import { CalendarPlus, Dumbbell, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { asDate, currentGym, day, formatDay, levelLabel, minutes, unique } from '../model'
import { buildProgram, programs, plannedDates, scheduleProgram, splits, type Split } from '../programs'
import { duration } from '../session'
import { useRange } from '../store'
import { Icon, MenuRow, Message, Section, Segment, Sheet } from './Common'
export function Programs() {
  const { d, map, set, show, toast, close } = useRange()
  const [split, pick] = useState<Split>('Full body')
  const [level, choose] = useState(1)
  const [start, change] = useState(day())
  const [weeks, repeat] = useState(4)
  const days = useMemo(() => buildProgram(d, split, level), [d, split, level])
  const dates = plannedDates(split, start, weeks)
  const clashes = dates.filter((x) => d.schedule.some((t) => t.date === x.date))
  const upcoming = d.schedule
    .filter(
      (x) =>
        x.block &&
        x.date >= day() &&
        !d.history.some((h) => h.plan.id === x.plan.id && day(h.start) === x.date),
    )
    .sort((a, b) => a.date.localeCompare(b.date))
  const groups = unique(upcoming.map((t) => t.block!))
  const valid = days.every((x) => x.ready) && dates.length > 0 && start >= day() && !clashes.length
  const schedule = () => {
    const events = scheduleProgram(d, split, days, start, weeks)
    if (!valid || !events.length) return
    set((s) => ({ ...s, schedule: [...s.schedule, ...events] }))
    toast(events.length + ' sessions added to your calendar')
    close()
  }
  return (
    <Sheet
      title="Strength programs"
      back
      foot={
        <button className="primary" disabled={!valid} onClick={schedule}>
          <CalendarPlus size={18} />
          Schedule {dates.length || ''} sessions
        </button>
      }
    >
      {groups.map((key) => {
        const block = upcoming.filter((t) => t.block === key)
        return (
          <div key={key} className="gym-row">
            <MenuRow
              title={block[0].program ?? 'Scheduled block'}
              copy={
                block.length +
                ' left · ' +
                formatDay(asDate(block[0].date)) +
                ' to ' +
                formatDay(asDate(block.at(-1)!.date))
              }
              onClick={() => show({ kind: 'date', date: block[0].date })}
            />
            <Icon
              label={'Remove ' + block[0].program + ' from calendar'}
              icon={Trash2}
              onClick={() => {
                if (
                  window.confirm(
                    'Remove ' + block.length + ' upcoming sessions? Your logged workouts are kept.',
                  )
                )
                  set((s) => ({
                    ...s,
                    schedule: s.schedule.filter((t) => !block.some((x) => x.id === t.id)),
                  }))
              }}
            />
          </div>
        )
      })}
      <Section name="Weekly split" />
      <div className="split-picker">
        {splits.map((s) => (
          <button
            key={s}
            aria-label={s + ' · ' + programs[s].length + ' days'}
            onClick={() => pick(s)}
            aria-pressed={split === s}
          >
            <strong>{s}</strong>
            <span>{programs[s].length} days</span>
            <div aria-hidden>
              {Array.from({ length: 7 }, (_, i) => (
                <i key={i} className={programs[s].some((x) => x.offset === i) ? 'active' : ''} />
              ))}
            </div>
          </button>
        ))}
      </div>
      <MenuRow
        icon={Dumbbell}
        title={currentGym(d.prefs)?.name ?? 'All equipment'}
        copy="Switch gym or manage weights"
        onClick={() => show({ kind: 'gym' })}
      />
      <Segment
        label="Program difficulty"
        items={['Beginner', 'Intermediate'] as const}
        selected={level === 1 ? 'Beginner' : 'Intermediate'}
        onPick={(x) => choose(x === 'Beginner' ? 1 : 2)}
      />
      <div className="row-fields">
        <label className="field">
          <span>First session</span>
          <input
            type="date"
            min={day()}
            max="9999-10-31"
            value={start}
            onChange={(ev) => change(ev.target.value)}
          />
        </label>
        <label className="field">
          <span>Duration</span>
          <select value={weeks} onChange={(ev) => repeat(+ev.target.value)}>
            {[1, 4, 8].map((w) => (
              <option value={w} key={w}>
                {w} week{w > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Section name="Week preview" />
      {days.map(({ plan, ready, missing, label }, i) => (
        <div key={label}>
          {plan.items.length > 0 ? (
            <MenuRow
              title={(dates.length ? formatDay(asDate(dates[i].date)) + ' · ' : '') + label}
              copy={
                plan.items.length +
                ' moves · ' +
                minutes(duration(plan, d.prefs, map)) +
                ' min · ' +
                plan.items.map((x) => map.get(x.ex)!.name).join(', ')
              }
              onClick={() => show({ kind: 'plan', plan })}
            />
          ) : (
            <h3>{label}</h3>
          )}
          {!ready ? (
            <Message warn>
              {label} needs more compatible exercises. Check your gym, exclusions and difficulty.
            </Message>
          ) : missing.length > 0 ? (
            <p className="caption">Unavailable accessories omitted · {missing.length}</p>
          ) : null}
        </div>
      ))}
      {!!clashes.length && (
        <Message warn>
          Already scheduled on {formatDay(asDate(clashes[0].date))}. Choose another start date or adjust
          your calendar.
        </Message>
      )}
      <p className="caption">
        {levelLabel[level]} · {level === 1 ? 'Up to two' : 'Up to three'} sets. Rest on the unmarked
        days. Warm up before lifting and start with a comfortable load. The weekly pattern repeats with
        the same exercises.
      </p>
    </Sheet>
  )
}
