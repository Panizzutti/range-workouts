import { useId, useState } from 'react'
import type { Exercise } from '../data/types'
import { formatDay, type History, type Unit } from '../model'
import { exerciseSeries, type Series } from '../trend'

/** One chronological observation per stop, equal spacing for easier scrubbing. */
export function Trend({ series }: { series: Series }) {
  const id = 'fill' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const [cursor, at] = useState<number>()
  const { points, format, label } = series
  const list = points.slice(-30)
  const end = list.length - 1
  const pick = cursor === undefined ? end : Math.min(cursor, end)
  if (!list.length) return null
  const top = Math.max(...list.map((p) => p.value)),
    low = Math.min(...list.map((p) => p.value))
  const pts = list.map(({ value }, i) => ({
    x: end ? 10 + (300 * i) / end : 160,
    y: top === low ? 56 : 95 - ((value - low) * 76) / (top - low),
  }))
  const text = format(list[pick].value)
  const description = formatDay(list[pick].when, true) + ' · ' + text
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p.x + ' ' + p.y).join(' ')
  const info =
    label +
    ' · ' +
    list.length +
    ' entries · ' +
    format(list[0].value) +
    ' to ' +
    format(list[end].value)
  return (
    <section className="series-chart" aria-label={label + ' trend'}>
      <div className="topline">
        <b>{text}</b>
        <span>{formatDay(list[pick].when, true)}</span>
      </div>
      {end > 0 ? (
        <>
          <div className="plot">
            <svg viewBox="0 0 320 112" role="img" aria-label={info}>
              <title>{info}</title>
              <defs>
                <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity=".25" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity=".01" />
                </linearGradient>
              </defs>
              {[19, 57, 95].map((y) => (
                <path key={y} stroke="var(--edge)" d={'M10 ' + y + 'h300'} strokeDasharray="3 5" />
              ))}
              <path fill={'url(#' + id + ')'} d={path + 'L310 108H10Z'} />
              <path
                fill="none"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth="2.5"
                d={path}
              />
              <path stroke="currentColor" strokeOpacity=".6" d={'M' + pts[pick].x + ' 7V105'} />
              {pts.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={pick === i ? 5.3 : 2.7}
                  strokeWidth={pick === i ? 2.3 : 1.5}
                  stroke="var(--raised)"
                  fill={pick === i ? 'var(--white)' : 'currentColor'}
                />
              ))}
            </svg>
            <input
              type="range"
              min={0}
              max={end}
              value={pick}
              aria-label={'Explore ' + label}
              aria-valuetext={description}
              onChange={(ev) => at(+ev.target.value)}
            />
          </div>
          <div className="topline">
            <small>{formatDay(list[0].when)}</small>
            <small>{list.length} entries · Drag to explore</small>
          </div>
        </>
      ) : (
        <small>Log another session to see a trend.</small>
      )}
      {series.hint && <p className="caption">{series.hint}</p>}
    </section>
  )
}
export function MovementTrends({ recent, e, unit }: { recent: History[]; e: Exercise; unit: Unit }) {
  const series = exerciseSeries(recent, e, unit)
  const [label, select] = useState('')
  const selected = series.find((s) => s.label === label) ?? series[0]
  if (!selected) return null
  return (
    <>
      <div className="chips scroller">
        {series.map((s) => (
          <button key={s.label} aria-pressed={s === selected} onClick={() => select(s.label)}>
            {s.label}
          </button>
        ))}
      </div>
      <Trend series={selected} key={selected.label} />
      <p className="caption">Comparisons exclude warm-up sets.</p>
    </>
  )
}
