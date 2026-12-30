import {
  ChevronDown,
  FlipHorizontal2,
  Maximize2,
  Minimize2,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Exercise } from '../data/types'
import type { MuscleFocus } from './focus'
import { Figure } from './Figure'
import { clamp, phase } from './pose'
import type { View } from './scene'

type Props = {
  e: Exercise
  focus?: MuscleFocus
  showFocus?: boolean
  onFocusChange?: (focus: MuscleFocus) => void
  startMirrored?: boolean
  frame?: number
  frozen?: boolean
  interactive?: boolean
  onMirror?: (v: boolean) => void
  className?: string
  expandedPanel?: (exit: () => void) => ReactNode
}
export function Coach({
  e,
  startMirrored = false,
  focus,
  onFocusChange,
  showFocus = true,
  frame,
  interactive = true,
  frozen = false,
  onMirror,
  className = '',
  expandedPanel,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const outer = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<'wait' | 'ready' | 'flat'>('wait')
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [rate, setRate] = useState(1),
    [full, setFull] = useState(false)
  const [picked, pick] = useState<MuscleFocus>('both')
  const target = e.secondary.length ? (focus ?? picked) : 'both'
  const [v, setView] = useState<View>({
    focus: target,
    t: frame ?? 0.72,
    yaw: e.angle ?? 27,
    zoom: 1,
    tilt: 9,
    mirror: startMirrored,
  })
  const current = useRef(v)
  const timer = useRef(0),
    dirty = useRef(false),
    visible = useRef(true)
  const swipe = useRef<{ x: number; y: number; yaw: number; tilt: number } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef({ distance: 0, zoom: 1 })
  const distance = () => {
    const [a, b] = pointers.current.values()
    return a && b ? Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) : 0
  }
  function release(id: number) {
    pointers.current.delete(id)
    if (pointers.current.size === 1) {
      const [p] = pointers.current.values()
      swipe.current = { ...p, yaw: current.current.yaw, tilt: current.current.tilt }
    } else swipe.current = null
  }
  const settings = useRef({ playing, rate, frame })
  function update(partial: Partial<View>) {
    current.current = { ...current.current, ...partial }
    setView(current.current)
    dirty.current = true
  }
  useLayoutEffect(() => {
    if (current.current.focus !== target) update({ focus: target })
  }, [target])
  useLayoutEffect(() => {
    settings.current = { playing: playing && !frozen, rate, frame }
    if (frame !== undefined) update({ t: frame })
  }, [playing, rate, frame, frozen])
  useLayoutEffect(() => {
    update({ mirror: startMirrored, yaw: (e.angle ?? 27) * (startMirrored ? -1 : 1), zoom: 1, tilt: 9 })
    timer.current = 0
  }, [e.id, startMirrored])
  useEffect(() => {
    let cancelled = false,
      id = 0,
      scene: Awaited<ReturnType<(typeof import('./scene'))['makeScene']>> | undefined
    const el = canvas.current!
    visible.current = true
    dirty.current = true
    const resize =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => {
            dirty.current = true
          })
    resize?.observe(el)
    setStatus('wait')
    const fallback = () => {
      if (!cancelled) setStatus('flat')
      scene?.dispose()
      scene = undefined
    }
    const lost = (ev: Event) => {
      ev.preventDefault()
      fallback()
    }
    el.addEventListener('webglcontextlost', lost)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver((x) => {
            visible.current = x[0].isIntersecting
            dirty.current = true
          })
    observer?.observe(el)
    import('./scene')
      .then((lib) => (cancelled ? undefined : lib.makeScene(el, e, current.current)))
      .then((s) => {
        if (!s) return
        if (cancelled) {
          s.dispose()
          return
        }
        scene = s
        scene.render(current.current)
        setStatus('ready')
      })
      .catch(fallback)
    let prev = performance.now(),
      lastText = 0
    function tick(now: number) {
      id = requestAnimationFrame(tick)
      if (!visible.current || document.hidden) {
        prev = now
        return
      }
      if (now - prev < 30 && !dirty.current) return
      const ms = Math.min(now - prev, 100)
      prev = now
      const ctrl = settings.current
      if (resize && !dirty.current && (!ctrl.playing || ctrl.frame !== undefined)) return
      if (ctrl.playing && ctrl.frame === undefined) {
        timer.current += ms * 0.001 * ctrl.rate
        current.current = {
          ...current.current,
          t: e.loop ? (timer.current / 4) % 1 : phase(e.kind, timer.current),
        }
        if (now - lastText > (scene ? 100 : 52)) {
          setView(current.current)
          lastText = now
        }
      }
      try {
        scene?.render(current.current)
      } catch {
        fallback()
      }
      dirty.current = false
    }
    id = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      cancelAnimationFrame(id)
      observer?.disconnect()
      resize?.disconnect()
      pointers.current.clear()
      swipe.current = null
      el.removeEventListener('webglcontextlost', lost)
      scene?.dispose()
    }
  }, [e, full])
  useEffect(() => {
    if (!full) return
    const others = [...document.querySelectorAll<HTMLElement>('#root,.sheet-wrap')].filter(
      (n) => !n.inert,
    )
    others.forEach((n) => {
      n.inert = true
    })
    outer.current?.querySelector<HTMLElement>('.coach-controls button')?.focus({ preventScroll: true })
    const back = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.stopImmediatePropagation()
        setFull(false)
      }
      if (ev.key === 'Tab' && outer.current) {
        const nodes = outer.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input, select, [tabindex="0"]',
        )
        const first = nodes[0],
          last = nodes[nodes.length - 1]
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault()
          last?.focus()
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault()
          first?.focus()
        }
      }
    }
    window.addEventListener('keydown', back, true)
    return () => {
      window.removeEventListener('keydown', back, true)
      others.forEach((n) => {
        n.inert = false
      })
      outer.current?.querySelector<HTMLElement>('.coach-controls button')?.focus({ preventScroll: true })
    }
  }, [full])
  const zoom = () => update({ zoom: v.zoom >= 2.4 ? 1 : v.zoom < 1.6 ? 1.65 : 2.55 })
  const toggleMirror = () => {
    update({ mirror: !v.mirror, yaw: -v.yaw })
    onMirror?.(!v.mirror)
  }
  const reset = () => update({ yaw: (e.angle ?? 27) * (v.mirror ? -1 : 1), tilt: 9, zoom: 1 })
  const content = (
    <section
      ref={outer}
      role={full ? 'dialog' : undefined}
      aria-modal={full || undefined}
      className={'coach ' + className + (full ? ' expanded' : '')}
      aria-label={e.name + ' movement demonstration'}
    >
      <div
        className="viewport"
        tabIndex={0}
        aria-label="Rotate with arrow keys or drag. Pinch or press plus and minus to zoom."
        onKeyDown={(e) => {
          const v = current.current
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
            update({ yaw: v.yaw + (e.key === 'ArrowRight' ? 12 : -12) })
          else if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
            update({ tilt: clamp(v.tilt + (e.key === 'ArrowUp' ? 7 : -7), -25, 70) })
          else if (['+', '=', '-'].includes(e.key))
            update({ zoom: clamp(v.zoom + (e.key === '-' ? -0.2 : 0.2), 0.75, 3) })
          else return
          e.preventDefault()
        }}
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId)
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size > 1) {
            swipe.current = null
            pinch.current = { distance: distance(), zoom: current.current.zoom }
            return
          }
          swipe.current = { x: ev.clientX, y: ev.clientY, yaw: v.yaw, tilt: v.tilt }
        }}
        onPointerMove={(ev) => {
          if (!pointers.current.has(ev.pointerId)) return
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size > 1) {
            update({ zoom: clamp((pinch.current.zoom * distance()) / pinch.current.distance, 0.75, 3) })
            return
          }
          if (swipe.current)
            update({
              yaw: swipe.current.yaw - (ev.clientX - swipe.current.x) * 0.68,
              tilt: clamp(swipe.current.tilt + (ev.clientY - swipe.current.y) * 0.31, -25, 70),
            })
        }}
        onPointerUp={(ev) => release(ev.pointerId)}
        onPointerCancel={(ev) => release(ev.pointerId)}
        onLostPointerCapture={(ev) => release(ev.pointerId)}
        onDoubleClick={zoom}
      >
        <canvas
          ref={canvas}
          aria-label={'Rotatable demonstration of ' + e.name}
          style={{ opacity: status === 'ready' ? 1 : 0 }}
        />
        {status !== 'ready' && (
          <Figure
            e={e}
            focus={target}
            t={v.t}
            mirror={v.mirror}
            yaw={v.yaw}
            tilt={v.tilt}
            zoom={v.zoom}
            fixed
          />
        )}
      </div>
      <div className="coach-tag">
        <Move3d size={15} />
        {status === 'flat' ? 'Pose view' : '3D'}
        {e.unilateral && (v.mirror ? ' · RIGHT' : ' · LEFT')}
      </div>
      <div className="coach-controls">
        <button aria-label={full ? 'Exit full screen' : 'Full screen'} onClick={() => setFull(!full)}>
          {full ? <Minimize2 /> : <Maximize2 />}
        </button>
        <button aria-label="Zoom" onClick={zoom}>
          <ZoomIn />
        </button>
        {interactive && (
          <button aria-label="Mirror exercise" aria-pressed={v.mirror} onClick={toggleMirror}>
            <FlipHorizontal2 />
          </button>
        )}
        <button aria-label="Reset camera" onClick={reset}>
          <RotateCcw />
        </button>
      </div>
      {interactive && (
        <div className="play-controls">
          <button
            aria-label={playing ? 'Pause demonstration' : 'Play demonstration'}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step=".001"
            value={v.t}
            aria-label="Scrub demonstration"
            onChange={(event) => {
              const t = +event.target.value
              setPlaying(false)
              timer.current = e.loop
                ? t * 4
                : (Math.acos(1 - 2 * t) / Math.PI) *
                  (e.kind === 'static' ? 7.2 * 0.35 : e.kind === 'strength' ? 2.4 : 2.7)
              update({ t })
            }}
          />
          {showFocus && e.secondary.length > 0 && (
            <label className="focus-select" data-active={target} title="Choose highlighted muscles">
              <span className="focus-dots" aria-hidden="true" />
              <span aria-hidden="true" data-label={target[0].toUpperCase() + target.slice(1)} />
              <ChevronDown size={14} aria-hidden="true" />
              <select
                value={target}
                aria-label="Highlighted muscles"
                onChange={(event) => {
                  const value = event.currentTarget.value as MuscleFocus
                  pick(value)
                  onFocusChange?.(value)
                }}
              >
                <option value="both">Both groups</option>
                <option value="primary">Primary only · {e.primary.join(', ')}</option>
                <option value="secondary">Secondary only · {e.secondary.join(', ')}</option>
              </select>
            </label>
          )}
          <button
            aria-label="Change playback speed"
            onClick={() => setRate(rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1)}
          >
            {rate}×
          </button>
        </div>
      )}
      {full && expandedPanel?.(() => setFull(false))}
    </section>
  )
  return full ? createPortal(content, document.body) : content
}
