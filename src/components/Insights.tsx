import { useMemo, useState } from 'react'
import { ArrowRight, ChartNoAxesCombined, CalendarPlus, LockKeyhole } from 'lucide-react'
import { muscleActivity, reviewTraining, type Role } from '../analysis'
import { day, longTime, displayWeight, title, asDate, formatDay, type History } from '../model'
import { muscles, type Muscle } from '../data/types'
import { useRange } from '../store'
import { ExerciseRow, MenuRow, Message, PlanRow, Section, Segment, Sheet } from './Common'
import { Trend } from './Trends'

export function Insights() {
  const { d, map, show } = useRange()
  const [review, display] = useState<ReturnType<typeof reviewTraining>>()
  return (
    <Sheet title="Training review" back>
      {!review ? (
        <div className="setup-card">
          <div className="inline">
            <LockKeyhole size={20} />
            <h3>One-time review</h3>
          </div>
          <p>
            Compare the last 28 days with the previous 28. Range will use logged sets, stretch times,
            mobility tests and preferences to suggest a next step.
          </p>
          <p>
            Runs on this device. No AI request or extra upload. Notes are excluded. Your existing account
            sync setting stays the same.
          </p>
          <button className="primary more" onClick={() => display(reviewTraining(d, map))}>
            Analyze my history once
          </button>
        </div>
      ) : (
        <>
          <div className="setup-card">
            <div className="inline">
              <ChartNoAxesCombined size={18} />
              <h3>
                {formatDay(asDate(review.from))} – {formatDay(asDate(review.end))}
              </h3>
            </div>
            <div className="review-grid">
              <div>
                <span>Activity</span>
                <span>Prior 28d</span>
                <span>Last 28d</span>
              </div>
              {review.facts.map((f) => (
                <div key={f.label}>
                  <span>{f.label}</span>
                  <span>{review.baseline ? f.before : '—'}</span>
                  <strong>{f.now}</strong>
                </div>
              ))}
            </div>
            <p className="caption">
              Completed sets and holds only. Warm-ups are excluded. Missing entries may affect
              comparisons.
            </p>
          </div>
          <Section name="What stands out" />
          <ul className="tips-list">
            {review.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          {review.suggestion ? (
            <>
              <Section name="Suggested stretch" />
              <p>{review.suggestion.copy}</p>
              <PlanRow plan={review.suggestion.plan} />
            </>
          ) : (
            <Message>
              No short beginner flow fits your filters. Review your preferences in Coach.
            </Message>
          )}
          <MenuRow
            title="Plan ahead"
            copy="Pick a routine and a date"
            icon={CalendarPlus}
            onClick={() => show({ kind: 'date', date: day() })}
          />
          <button className="text-button" onClick={() => display(undefined)}>
            Clear this review
          </button>
        </>
      )}
    </Sheet>
  )
}
export function MuscleTrends({
  data,
  muscle,
  select,
}: {
  data: History[]
  muscle?: Muscle
  select: (m: Muscle | undefined) => void
}) {
  const { d, map, go } = useRange()
  const [role, choose] = useState<Role>('Primary')
  const [label, metric] = useState('')
  const stats = useMemo(
    () => (muscle ? muscleActivity(data, map, muscle, role, d.prefs.unit) : null),
    [data, map, muscle, role, d.prefs.unit],
  )
  const series = stats?.series.find((s) => s.label === label) ?? stats?.series[0]
  return (
    <div className="muscle-trends">
      <label className="field">
        <span>Muscle trends</span>
        <select
          aria-label="Select muscle"
          value={muscle ?? ''}
          onChange={(ev) => select((ev.target.value || undefined) as Muscle | undefined)}
        >
          <option value="">Tap the body or choose a muscle</option>
          {muscles.map((m) => (
            <option key={m} value={m}>
              {title(m)}
            </option>
          ))}
        </select>
      </label>
      {stats && muscle && (
        <>
          <Segment
            label="Muscle role"
            items={['Primary', 'Secondary'] as const}
            selected={role}
            onPick={choose}
          />
          {series ? (
            <>
              <div className="muscle-summary">
                <strong>
                  {stats.days} {stats.days === 1 ? 'day' : 'days'} · {stats.sets} sets & holds
                </strong>
                <p className="caption">
                  {[
                    stats.seconds ? longTime(stats.seconds) + ' stretching' : '',
                    stats.reps ? stats.reps + ' reps' : '',
                    stats.volume
                      ? displayWeight(stats.volume, d.prefs.unit, 1) + ' ' + d.prefs.unit + ' volume'
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {(stats.left > 0 || stats.right > 0) && (
                  <p className="caption">
                    Single-side entries · {stats.left} left · {stats.right} right
                  </p>
                )}
              </div>
              {stats.series.length > 1 && (
                <div className="chips">
                  {stats.series.map((s) => (
                    <button key={s.label} aria-pressed={series === s} onClick={() => metric(s.label)}>
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
              <Trend series={series} key={muscle + role + series.label} />
              <p className="caption">
                Daily totals for days with entries, up to 30 points. Each exercise counts in full for
                each target. Warm-ups are excluded.
              </p>
              <details className="all-muscles">
                <summary>Exercises ({stats.exercises.length})</summary>
                {stats.exercises.map(([id, n]) => (
                  <ExerciseRow
                    key={id}
                    e={map.get(id)!}
                    compact
                    action={<span className="caption">× {n}</span>}
                  />
                ))}
              </details>
            </>
          ) : (
            <p className="caption">
              No {role.toLowerCase()} work for {muscle} in this period, excluding warm-ups.
            </p>
          )}
          <button className="text-button" onClick={() => go('explore', { muscles: [muscle] })}>
            Find {muscle} exercises <ArrowRight size={16} />
          </button>
        </>
      )}
    </div>
  )
}
