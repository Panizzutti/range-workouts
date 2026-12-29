import {
  FlipHorizontal2,
  Maximize2,
  Minimize2,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Exercise } from '../data/types'
import { Figure } from './Figure'
import { clamp, phase } from './pose'
import type { View } from './scene'

type Props = {
  e: Exercise
  startMirrored?: boolean
  frame?: number
  interactive?: boolean
  onMirror?: (v: boolean) => void
  className?: string
}
export function Coach({
  e,
  startMirrored = false,
  frame,
  interactive = true,
  onMirror,
  className = '',
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<'wait' | 'ready' | 'flat'>('wait')
  const [playing, setPlaying] = useState(
    () => frame === undefined && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [rate, setRate] = useState(1),
    [full, setFull] = useState(false)
  const [v, setView] = useState<View>({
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
  const settings = useRef({ playing, rate, frame })
  function update(partial: Partial<View>) {
    current.current = { ...current.current, ...partial }
    setView(current.current)
    dirty.current = true
  }
  useLayoutEffect(() => {
    settings.current = { playing, rate, frame }
    if (frame !== undefined) update({ t: frame })
  }, [playing, rate, frame])
  useLayoutEffect(() => {
    update({ mirror: startMirrored, yaw: (e.angle ?? 27) * (startMirrored ? -1 : 1), zoom: 1, tilt: 9 })
    timer.current = 0
  }, [e.id, startMirrored])
  useEffect(() => {
    let cancelled = false,
      id = 0,
      scene: Awaited<ReturnType<(typeof import('./scene'))['makeScene']>> | undefined
    const el = canvas.current!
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
    const observer = new IntersectionObserver((x) => {
      visible.current = x[0].isIntersecting
      dirty.current = true
    })
    observer.observe(el)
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
      observer.disconnect()
      el.removeEventListener('webglcontextlost', lost)
      scene?.dispose()
    }
  }, [e])
  useEffect(() => {
    if (!full) return
    const back = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.stopImmediatePropagation()
        setFull(false)
      }
    }
    window.addEventListener('keydown', back, true)
    return () => window.removeEventListener('keydown', back, true)
  }, [full])
  const zoom = () => update({ zoom: v.zoom >= 2.4 ? 1 : v.zoom < 1.6 ? 1.65 : 2.55 })
  const toggleMirror = () => {
    update({ mirror: !v.mirror, yaw: -v.yaw })
    onMirror?.(!v.mirror)
  }
  const reset = () => update({ yaw: (e.angle ?? 27) * (v.mirror ? -1 : 1), tilt: 9, zoom: 1 })
  return (
    <section
      className={'coach ' + className + (full ? ' expanded' : '')}
      aria-label={e.name + ' movement demonstration'}
    >
      <div
        className="viewport"
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId)
          swipe.current = { x: ev.clientX, y: ev.clientY, yaw: v.yaw, tilt: v.tilt }
        }}
        onPointerMove={(ev) => {
          if (swipe.current)
            update({
              yaw: swipe.current.yaw - (ev.clientX - swipe.current.x) * 0.68,
              tilt: clamp(swipe.current.tilt + (ev.clientY - swipe.current.y) * 0.31, -25, 70),
            })
        }}
        onPointerUp={() => {
          swipe.current = null
        }}
        onPointerCancel={() => {
          swipe.current = null
        }}
        onDoubleClick={zoom}
      >
        <canvas
          ref={canvas}
          aria-label={'Rotatable demonstration of ' + e.name}
          style={{ opacity: status === 'ready' ? 1 : 0 }}
        />
        {status !== 'ready' && <Figure e={e} t={v.t} mirror={v.mirror} yaw={v.yaw} fixed />}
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
          <button
            aria-label="Change playback speed"
            onClick={() => setRate(rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1)}
          >
            {rate}×
          </button>
        </div>
      )}
    </section>
  )
}
