import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Footprints,
  Heart,
  Info,
  Layers3,
  Minus,
  Play,
  Plus,
  Search,
  Sparkles,
  TriangleAlert,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { shoeOnly } from '../builder'
import { Figure } from '../coach/Figure'
import type { Exercise } from '../data/types'
import { levelLabel, minutes, rarityLabel, summarize, title, type Routine } from '../model'
import { duration } from '../session'
import { useRange } from '../store'
type Btn = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: LucideIcon
  label: string
  active?: boolean
}
export function Icon({ icon: Symbol, label, className = '', active, children, ...rest }: Btn) {
  return (
    <button
      type="button"
      className={'icon ' + className}
      aria-label={label}
      title={label}
      aria-pressed={active}
      {...rest}
    >
      {Symbol && <Symbol size={20} />}
      {children}
    </button>
  )
}
export function Section({
  name,
  action,
  click,
  children,
}: {
  name: string
  action?: string
  click?: () => void
  children?: ReactNode
}) {
  return (
    <div className="section-title">
      <h2>{name}</h2>
      {action ? (
        <button className="text-button" onClick={click}>
          {action}
        </button>
      ) : (
        children
      )}
    </div>
  )
}
export function Brand() {
  return (
    <span className="brand">
      <svg viewBox="0 0 42 32" width={39} height={30} fill="currentColor" aria-hidden="true">
        <path d="M.6 28.5 16.3 2h11L11.6 28.5zM15 28.5 30.7 2H36a5 5 0 0 1 4.3 7.6l-4.9 8.2H32l6.3 10.7H26.7l-4.1-7-4.2 7z" />
      </svg>
      Range
    </span>
  )
}
export function PageTitle({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="page-title">
      <div>
        {subtitle && <p>{subtitle}</p>}
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  )
}
export function Empty({
  icon: Symbol = Activity,
  title,
  copy,
  children,
}: {
  icon?: LucideIcon
  title: string
  copy?: string
  children?: ReactNode
}) {
  return (
    <div className="empty">
      <span>
        <Symbol size={24} />
      </span>
      <h3>{title}</h3>
      {copy && <p>{copy}</p>}
      {children}
    </div>
  )
}
export function Message({ children, warn = false }: { children: ReactNode; warn?: boolean }) {
  return (
    <div className={'note-box' + (warn ? ' warning' : '')}>
      {warn ? <TriangleAlert size={18} /> : <Info size={18} />}
      <div>{children}</div>
    </div>
  )
}
export function Sheet({
  title,
  children,
  close,
  foot,
  action,
  wide = false,
  back = false,
}: {
  title: string
  children: ReactNode
  close?: () => void
  foot?: ReactNode
  action?: ReactNode
  wide?: boolean
  back?: boolean
}) {
  const { close: defaultClose } = useRange()
  const exit = close ?? defaultClose
  const handle = useRef(exit)
  handle.current = exit
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!,
      prev = document.activeElement as HTMLElement
    function key(e: KeyboardEvent) {
      if (
        document.querySelectorAll('.sheet-wrap')[document.querySelectorAll('.sheet-wrap').length - 1] !==
        el
      )
        return
      if (e.key === 'Escape') {
        e.preventDefault()
        handle.current()
      }
      if (e.key === 'Tab') {
        const nodes = Array.from(
          el.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input, textarea, select, [tabindex="0"], a[href]',
          ),
        ).filter((n) => n.getClientRects().length)
        if (!nodes.length) return
        const first = nodes[0],
          last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', key)
    el.querySelector<HTMLElement>('.sheet-head button')?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', key)
      prev?.focus?.({ preventScroll: true })
    }
  }, [])
  return createPortal(
    <div
      className="sheet-wrap"
      ref={ref}
      onMouseDown={(ev) => {
        if (ev.target === ev.currentTarget) exit()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={'sheet' + (wide ? ' wide' : '')}
      >
        <div className="sheet-head">
          <Icon label={back ? 'Back' : 'Close'} icon={back ? ChevronLeft : X} onClick={exit} />
          <h2>{title}</h2>
          <div className="head-action">{action}</div>
        </div>
        <div className="sheet-body">{children}</div>
        {foot && <div className="sheet-foot">{foot}</div>}
      </section>
    </div>,
    document.body,
  )
}
export function SearchBox({
  value,
  change,
  placeholder = 'Find an exercise',
  label = 'Search exercises',
}: {
  value: string
  change: (s: string) => void
  placeholder?: string
  label?: string
}) {
  return (
    <div className="searchbox">
      <Search size={19} />
      <input
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(ev) => change(ev.target.value)}
      />
      {value && <Icon icon={X} label="Clear search" onClick={() => change('')} />}
    </div>
  )
}
export function Toggle({
  value,
  change,
  title,
  copy,
  disabled = false,
}: {
  value: boolean
  change: (v: boolean) => void
  title: string
  copy?: string
  disabled?: boolean
}) {
  return (
    <button
      role="switch"
      aria-checked={value}
      className="toggle"
      onClick={() => change(!value)}
      disabled={disabled}
    >
      <span>
        <b>{title}</b>
        {copy && <small>{copy}</small>}
      </span>
      <i />
    </button>
  )
}
export function Counter({
  label,
  value,
  step = 1,
  min = 0,
  max = 999,
  change,
  unit = '',
  labelOnly = false,
}: {
  label: string
  value: number
  change: (n: number) => void
  step?: number
  min?: number
  max?: number
  unit?: string
  labelOnly?: boolean
}) {
  const [edit, setEdit] = useState<string | null>(null)
  const limit = (v: number) =>
    Math.max(min, Math.min(max, Number((step >= 1 ? Math.round(v) : v).toFixed(2))))
  return (
    <div className="counter">
      <span>{label}</span>
      <div>
        <Icon
          icon={Minus}
          label={'Decrease ' + label}
          disabled={value <= min}
          onClick={() => change(limit(value - step))}
        />
        <div className="num-input">
          <input
            aria-label={label}
            inputMode={step % 1 !== 0 ? 'decimal' : 'numeric'}
            type="text"
            value={edit ?? value}
            onFocus={(ev) => {
              setEdit(String(value))
              ev.target.select()
            }}
            onBlur={() => {
              if (edit !== null && edit.trim() && Number.isFinite(+edit)) change(limit(+edit))
              setEdit(null)
            }}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter') ev.currentTarget.blur()
            }}
            onChange={(ev) => {
              const s = ev.target.value.replace(',', '.')
              if (/^\d{0,6}(\.\d{0,2})?$/.test(s)) {
                setEdit(s)
                if (s && Number.isFinite(+s) && +s >= min && +s <= max) change(limit(+s))
              }
            }}
          />
          {unit && <small>{unit}</small>}
        </div>
        <Icon
          icon={Plus}
          label={'Increase ' + label}
          disabled={value >= max}
          onClick={() => change(limit(value + step))}
        />
      </div>
    </div>
  )
}
export function Segment<T extends string>({
  items,
  selected,
  onPick,
  label,
}: {
  items: readonly T[]
  selected: T
  onPick: (t: T) => void
  label: string
}) {
  return (
    <div className="segment" role="group" aria-label={label}>
      {items.map((x) => (
        <button key={x} aria-pressed={selected === x} onClick={() => onPick(x)}>
          {title(x)}
        </button>
      ))}
    </div>
  )
}
export function ExerciseRow({
  e,
  click,
  action,
  description,
  compact = false,
  index,
}: {
  e: Exercise
  click?: () => void
  action?: ReactNode
  description?: string
  compact?: boolean
  index?: number
}) {
  const { d, show, favorite } = useRange()
  return (
    <div className={'exercise-row' + (compact ? ' compact' : '')}>
      <button className="row-main" onClick={click ?? (() => show({ kind: 'exercise', ex: e.id }))}>
        {index !== undefined && <span className="row-index">{index + 1}</span>}
        <span className="figure-bg">
          <Figure e={e} t={0.95} />
        </span>
        <span className="row-title">
          <strong>{e.name}</strong>
          <small>
            {description ??
              summarize(e.primary, 2) + (e.gear.length ? ' · ' + title(e.gear[0]) : ' · Bodyweight')}
          </small>
          {!compact && (
            <span className="mini-tags">
              <span>{levelLabel[e.level]}</span>
              {shoeOnly(e) && (
                <span>
                  <Footprints size={12} />
                  Shoes only
                </span>
              )}
              {e.rarity >= 4 && (
                <span className="rare">
                  <Sparkles size={12} />
                  {rarityLabel[e.rarity]}
                </span>
              )}
            </span>
          )}
        </span>
      </button>
      {action ?? (
        <Icon
          label={d.stars.includes(e.id) ? 'Remove favorite' : 'Favorite ' + e.name}
          active={d.stars.includes(e.id)}
          className="favor"
          icon={Heart}
          onClick={() => favorite(e.id)}
        />
      )}
    </div>
  )
}
export function PlanMeta({ plan, compact = false }: { plan: Routine; compact?: boolean }) {
  const { map, d } = useRange()
  return (
    <div className="plan-meta">
      <span>
        <Clock3 />
        {minutes(duration(plan, d.prefs, map))} min
      </span>
      <i />
      <span>
        <Layers3 />
        {plan.items.length} {plan.items.length === 1 ? 'move' : 'moves'}
      </span>
      {!compact && (
        <>
          <i />
          <span>
            <Activity />
            {levelLabel[Math.max(...plan.items.map((x) => map.get(x.ex)?.level ?? 1))]}
          </span>
        </>
      )}
    </div>
  )
}
export function Artwork({ art = 0 }: { art?: number }) {
  return <span aria-hidden="true" className={'art art-' + art} />
}
export function PlanRow({ plan, copy, action }: { plan: Routine; copy?: string; action?: ReactNode }) {
  const { show, start, map } = useRange()
  return (
    <div className="plan-row">
      <button className="row-main" onClick={() => show({ kind: 'plan', plan })}>
        {plan.art !== undefined ? (
          <Artwork art={plan.art} />
        ) : (
          <span className="figure-bg">
            <Figure e={map.get(plan.items[0].ex)!} />
          </span>
        )}
        <span className="row-title">
          <strong>{plan.name}</strong>
          {copy ? <small>{copy}</small> : <PlanMeta plan={plan} compact />}
        </span>
      </button>
      {action ?? (
        <Icon
          label={'Start ' + plan.name}
          className="play-circ"
          icon={Play}
          onClick={() => start(plan)}
        />
      )}
    </div>
  )
}
export function MenuRow({
  icon: Symbol,
  title,
  copy,
  onClick,
  children,
  destructive = false,
}: {
  icon?: LucideIcon
  title: string
  copy?: string
  onClick: () => void
  children?: ReactNode
  destructive?: boolean
}) {
  return (
    <button className={'menu-row' + (destructive ? ' danger' : '')} onClick={onClick}>
      {Symbol && (
        <span className="menu-icon">
          <Symbol size={20} />
        </span>
      )}
      <span className="row-title">
        <b>{title}</b>
        {copy && <small>{copy}</small>}
      </span>
      {children ?? <ChevronRight size={18} />}
    </button>
  )
}
export function Confirm({
  title,
  description,
  action,
  onConfirm,
  onCancel,
}: {
  title: string
  description: string
  action: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Sheet
      title={title}
      close={onCancel}
      foot={
        <>
          <button className="secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="primary destructive" onClick={onConfirm}>
            {action}
          </button>
        </>
      }
    >
      <p>{description}</p>
    </Sheet>
  )
}
