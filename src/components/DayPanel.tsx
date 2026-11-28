import { useState } from 'react'
import { Bell, Cake, FolderKanban, Hourglass, Plus, Presentation } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { dayView } from '../lib/selectors'
import { fmtTime, today } from '../lib/dates'
import type { DateStr } from '../lib/types'
import { ActionRow } from './ActionRow'
import { Card, Chip, Hand, Input, Textarea, cx } from './ui'

function Block({ title, tone = 'ink', children, count }: { title: string; tone?: 'ink' | 'red' | 'green' | 'amber'; children: React.ReactNode; count?: number }) {
  const color = { ink: 'text-ink', red: 'text-red', green: 'text-green', amber: 'text-amber' }[tone]
  return (
    <div>
      <div className="flex items-center gap-2 px-3.5 pt-3 pb-1">
        <span className={cx('font-display text-[13px] font-semibold uppercase tracking-[.1em] leading-none', color)}>{title}</span>
        {count !== undefined && count > 0 && <span className="text-[11px] text-muted">{count}</span>}
      </div>
      {children}
    </div>
  )
}

/** The day page from the "Initial / Current View" sketch: time-specific | day-specific | due by | start by | notes. */
export function DayPanel({ date }: { date: DateStr }) {
  const data = useStore()
  const v = dayView(data, date)
  const isToday = date === today()
  const [quick, setQuick] = useState('')
  const [time, setTime] = useState('')
  const addQuick = () => {
    if (!quick.trim()) return
    store().newAction({ title: quick.trim(), dateKind: 'on', date, time: time || undefined })
    setQuick(''); setTime('')
  }
  const nothing = !v.timeSpecific.length && !v.daySpecific.length && !v.dueBy.length && !v.startBy.length && !v.meetings.length && !v.ticklers.length && !v.specials.length && !v.waitingDue.length && !v.projectsDue.length

  return (
    <div className="grid gap-4 md:grid-cols-5">
      <Card className="md:col-span-3 overflow-hidden">
        <div className="divide-y divide-line">
          {(v.timeSpecific.length > 0 || v.meetings.length > 0) && (
            <Block title="Time-specific" tone="green">
              <ol className="relative ml-3.5 mr-3 mb-2 border-l-2 border-dashed border-green/40">
                {[...v.meetings.map((m) => ({ kind: 'm' as const, time: m.time ?? '', m })), ...v.timeSpecific.map((a) => ({ kind: 'a' as const, time: a.time ?? '', a }))]
                  .sort((x, y) => (x.time < y.time ? -1 : 1))
                  .map((row) => (
                    <li key={row.kind === 'm' ? row.m.id : row.a.id} className="relative pl-3">
                      <span className="absolute -left-[5px] top-4 size-2 rounded-full bg-green" />
                      <div className="flex items-start gap-1">
                        <span className="w-14 shrink-0 pt-3 text-xs font-semibold tabular-nums text-green">{fmtTime(row.time)}</span>
                        <div className="min-w-0 flex-1 -ml-3">
                          {row.kind === 'a' ? <ActionRow a={row.a} compact showContext={false} /> : (
                            <a href={`#/meetings/${row.m.id}`} className="flex items-center gap-2 px-3.5 py-2.5 text-sm hover:bg-surface-2/70 rounded-xl">
                              <Presentation size={15} className="text-ink" /><span className="font-medium">{row.m.title}</span><Chip>{row.m.type}</Chip>
                            </a>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
              </ol>
            </Block>
          )}
          {v.daySpecific.length > 0 && <Block title="Day-specific" count={v.daySpecific.length}>{v.daySpecific.map((a) => <ActionRow key={a.id} a={a} compact />)}</Block>}
          {v.dueBy.length > 0 && <Block title={isToday ? 'Due by today' : 'Due this day'} tone="red" count={v.dueBy.length}>{v.dueBy.map((a) => <ActionRow key={a.id} a={a} compact />)}</Block>}
          {v.startBy.length > 0 && <Block title={isToday ? 'Start by today' : 'Start this day'} tone="amber" count={v.startBy.length}>{v.startBy.map((a) => <ActionRow key={a.id} a={a} compact />)}</Block>}
          {(v.ticklers.length > 0 || v.specials.length > 0 || v.waitingDue.length > 0 || v.projectsDue.length > 0) && (
            <Block title="Reminders">
              <div className="flex flex-wrap gap-1.5 px-3.5 pb-3 pt-1">
                {v.ticklers.map((t) => <Chip key={t.id} tone="ink"><Bell size={11} />{t.title}</Chip>)}
                {v.specials.map((s) => <a key={s.id} href={`#/people/${s.person.id}`}><Chip tone="red"><Cake size={11} />{s.person.name} — {s.label}</Chip></a>)}
                {v.waitingDue.map((w) => <a key={w.id} href="#/waiting"><Chip tone="amber"><Hourglass size={11} />Expecting: {w.title}</Chip></a>)}
                {v.projectsDue.map((p) => <a key={p.id} href={`#/projects/${p.id}`}><Chip tone="red"><FolderKanban size={11} />Project due: {p.title}</Chip></a>)}
              </div>
            </Block>
          )}
          {nothing && (
            <div className="px-4 py-8 text-center">
              <Hand className="text-2xl">a clear day</Hand>
              <p className="mt-1 text-sm text-muted">Nothing on the calendar. Your Next Actions list is your menu.</p>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 border-t border-line bg-surface-2/40 px-3 py-2 no-print">
          <Plus size={16} className="text-muted shrink-0" />
          <input value={quick} onChange={(e) => setQuick(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addQuick()} placeholder="Add something that must happen this day…" className="h-9 flex-1 min-w-0 bg-transparent text-sm outline-none placeholder:text-muted/70" />
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-8 w-28 text-xs" aria-label="Time (optional)" />
        </div>
      </Card>
      <Card className="md:col-span-2 p-4 flex flex-col">
        <Hand tone="green" className="text-[19px]">Day-specific notes</Hand>
        <Textarea
          key={date}
          defaultValue={v.note}
          onBlur={(e) => store().setDayNote(date, e.target.value)}
          placeholder="Things to know today — not things to do."
          className="mt-2 flex-1 min-h-28 border-dashed bg-transparent"
        />
        {v.doneToday.length > 0 && (
          <div className="mt-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Done {isToday ? 'today' : 'this day'} · {v.doneToday.length}</div>
            <ul className="mt-1.5 space-y-1">
              {v.doneToday.slice(0, 6).map((a) => <li key={a.id} className="truncate text-[13px] text-muted line-through">{a.title}</li>)}
            </ul>
          </div>
        )}
      </Card>
    </div>
  )
}
