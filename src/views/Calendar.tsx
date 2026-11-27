import { useShallow } from 'zustand/react/shallow'
import { useState } from 'react'
import { Bell, CalendarDays, ChevronLeft, ChevronRight, History, Plus, Printer, Repeat, Trash2 } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { useRoute, go } from '../lib/router'
import { addDays, dayNum, dow, fmtDate, fmtTime, parseDate, relDate, today, toDateStr, unitLabel, weekDays } from '../lib/dates'
import { dayLoad, dayView } from '../lib/selectors'
import type { ID, Unit } from '../lib/types'
import { DayPanel } from '../components/DayPanel'
import { PeoplePicker } from '../components/ActionForm'
import { Button, Card, Chip, Empty, Field, Hand, IconButton, Input, PageHeader, Section, Segmented, Select, cx } from '../components/ui'
import { WeekStrip } from './Today'

type Mode = 'day' | 'week' | 'month' | 'tickler' | 'log'

export function Calendar() {
  const [, dateParam] = useRoute()
  const [mode, setMode] = useState<Mode>('week')
  const [date, setDate] = useState<string>(dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : today())
  const pick = (d: string) => { setDate(d); setMode('day') }
  return (
    <>
      <PageHeader kicker="hard landscape" title="Calendar" icon={<CalendarDays size={26} />} subtitle="Only what must happen on a specific day or time — plus your tickler and a log of what got done."
        actions={<IconButton label="Print" onClick={() => window.print()}><Printer size={18} /></IconButton>} />
      <Segmented className="mb-5 no-print" value={mode} onChange={setMode} options={[
        { value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' },
        { value: 'tickler', label: 'Tickler' }, { value: 'log', label: 'Log' },
      ]} />
      {mode === 'day' && (
        <>
          <div className="mb-3 flex items-center gap-2">
            <IconButton label="Previous day" onClick={() => setDate(addDays(date, -1))}><ChevronLeft size={18} /></IconButton>
            <h2 className="text-lg font-semibold">{fmtDate(date, { weekday: true })}</h2>
            <IconButton label="Next day" onClick={() => setDate(addDays(date, 1))}><ChevronRight size={18} /></IconButton>
            {date !== today() && <Button size="sm" variant="ghost" onClick={() => setDate(today())}>Today</Button>}
            <ThemeInput date={date} />
          </div>
          <div className="mb-4"><WeekStrip selected={date} onSelect={setDate} /></div>
          <DayPanel date={date} />
        </>
      )}
      {mode === 'week' && <Week date={date} setDate={setDate} onPick={pick} />}
      {mode === 'month' && <Month date={date} setDate={setDate} onPick={pick} />}
      {mode === 'tickler' && <TicklerView />}
      {mode === 'log' && <Log />}
    </>
  )
}

function ThemeInput({ date }: { date: string }) {
  const theme = useStore((s) => s.dayThemes[date] ?? '')
  return (
    <input key={date} defaultValue={theme} onBlur={(e) => store().setDayTheme(date, e.target.value)} placeholder="+ theme / location" className="ml-auto h-8 w-36 rounded-lg bg-transparent px-2 text-right font-hand text-lg text-red outline-none placeholder:text-muted/60 focus:bg-surface" />
  )
}

function Week({ date, setDate, onPick }: { date: string; setDate: (d: string) => void; onPick: (d: string) => void }) {
  const data = useStore()
  const days = weekDays(date)
  const t = today()
  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <IconButton label="Previous week" onClick={() => setDate(addDays(date, -7))}><ChevronLeft size={18} /></IconButton>
        <h2 className="text-lg font-semibold">{fmtDate(days[0])} – {fmtDate(days[6])}</h2>
        <IconButton label="Next week" onClick={() => setDate(addDays(date, 7))}><ChevronRight size={18} /></IconButton>
        <Button size="sm" variant="ghost" onClick={() => setDate(today())}>This week</Button>
      </div>
      <div className="grid gap-2 md:grid-cols-7">
        {days.map((d) => {
          const v = dayView(data, d)
          const items = [
            ...v.meetings.map((m) => ({ id: m.id, label: m.title, time: m.time, tone: 'ink' })),
            ...v.timeSpecific.map((a) => ({ id: a.id, label: a.title, time: a.time, tone: 'green' })),
            ...v.daySpecific.map((a) => ({ id: a.id, label: a.title, time: undefined, tone: 'muted' })),
            ...v.dueBy.filter((a) => a.date === d).map((a) => ({ id: a.id, label: `Due: ${a.title}`, time: undefined, tone: 'red' })),
            ...v.ticklers.map((x) => ({ id: x.id, label: x.title, time: undefined, tone: 'amber' })),
          ].sort((a, b) => ((a.time ?? '99') < (b.time ?? '99') ? -1 : 1))
          return (
            <button key={d} onClick={() => onPick(d)} className={cx('card flex min-h-28 flex-col rounded-2xl border bg-surface p-2.5 text-left shadow-card transition hover:border-muted md:min-h-56', d === t ? 'border-red/60' : 'border-line')}>
              <div className="flex items-baseline gap-1.5">
                <span className={cx('text-[11px] font-semibold uppercase tracking-wider', d === t ? 'text-red' : 'text-muted')}>{dow(d)}</span>
                <span className="text-lg font-semibold tabular-nums">{dayNum(d)}</span>
                {data.dayThemes[d] && <span className="ml-auto truncate font-hand text-[17px] text-red">{data.dayThemes[d]}</span>}
              </div>
              <ul className="mt-1.5 space-y-1">
                {items.map((it) => (
                  <li key={it.id} className={cx('truncate rounded-md px-1.5 py-0.5 text-[12px]', { ink: 'bg-ink-soft text-ink', green: 'bg-green-soft text-green', muted: 'bg-surface-2', red: 'bg-red-soft text-red', amber: 'bg-amber-soft text-amber' }[it.tone])}>
                    {it.time && <b className="mr-1 tabular-nums">{fmtTime(it.time)}</b>}{it.label}
                  </li>
                ))}
              </ul>
              {v.note && <p className="mt-auto pt-2 line-clamp-2 font-hand text-[15px] leading-tight text-green">{v.note}</p>}
            </button>
          )
        })}
      </div>
    </>
  )
}

function Month({ date, setDate, onPick }: { date: string; setDate: (d: string) => void; onPick: (d: string) => void }) {
  const data = useStore()
  const d0 = parseDate(date)
  const first = toDateStr(new Date(d0.getFullYear(), d0.getMonth(), 1))
  const grid = Array.from({ length: 42 }, (_, i) => addDays(weekDays(first)[0], i))
  const month = d0.getMonth()
  const t = today()
  const shift = (n: number) => setDate(toDateStr(new Date(d0.getFullYear(), d0.getMonth() + n, 1)))
  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <IconButton label="Previous month" onClick={() => shift(-1)}><ChevronLeft size={18} /></IconButton>
        <h2 className="text-lg font-semibold">{d0.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</h2>
        <IconButton label="Next month" onClick={() => shift(1)}><ChevronRight size={18} /></IconButton>
      </div>
      <Card className="p-2 sm:p-3">
        <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-muted">
          {weekDays(first).map((d) => <div key={d} className="py-1">{dow(d)}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {grid.map((d) => {
            const load = dayLoad(data, d)
            const inMonth = parseDate(d).getMonth() === month
            return (
              <button key={d} onClick={() => onPick(d)} className={cx('flex aspect-square sm:aspect-[4/3] flex-col items-center justify-start gap-1 rounded-xl p-1 text-sm transition hover:bg-surface-2', !inMonth && 'opacity-35', d === t && 'bg-ink text-on-ink hover:bg-ink')}>
                <span className="font-medium tabular-nums">{dayNum(d)}</span>
                <span className="flex flex-wrap justify-center gap-0.5">
                  {Array.from({ length: Math.min(load, 4) }).map((_, i) => <span key={i} className={cx('size-1.5 rounded-full', d === t ? 'bg-white' : 'bg-green')} />)}
                </span>
                {data.dayThemes[d] && <span className="hidden sm:block max-w-full truncate font-hand text-[13px] leading-none text-red">{data.dayThemes[d]}</span>}
              </button>
            )
          })}
        </div>
      </Card>
    </>
  )
}

const UNITS: Unit['unit'][] = ['day', 'week', 'month', 'year']

/** Tickler sketch: Activity/Event/Note · Date (→ calendar) · Recur every · Notify N days/weeks/months ahead · Persons. */
function TicklerView() {
  const ticklers = useStore(useShallow((s) => [...s.ticklers].sort((a, b) => a.date.localeCompare(b.date))))
  const people = useStore((s) => s.people)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(addDays(today(), 7))
  const [recurN, setRecurN] = useState(0)
  const [recurU, setRecurU] = useState<Unit['unit']>('month')
  const [aheadN, setAheadN] = useState(0)
  const [aheadU, setAheadU] = useState<Unit['unit']>('day')
  const [personIds, setPersonIds] = useState<ID[]>([])
  const add = () => {
    store().newTickler({ title: title.trim(), date, recur: recurN ? { n: recurN, unit: recurU } : undefined, notifyAhead: aheadN ? { n: aheadN, unit: aheadU } : undefined, personIds })
    store().runTicklers()
    setTitle(''); setPersonIds([])
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-4 space-y-4 h-fit">
        <Hand tone="green" className="text-xl">New tickler</Hand>
        <Field label="Activity / event / note"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Renew car insurance" /></Field>
        <Field label="Date" hint="Shows on the calendar as a day-specific note"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Recur every">
            <div className="flex gap-1.5"><Input type="number" min={0} value={recurN} onChange={(e) => setRecurN(Number(e.target.value) || 0)} className="w-16" />
              <Select value={recurU} onChange={(e) => setRecurU(e.target.value as Unit['unit'])}>{UNITS.map((u) => <option key={u} value={u}>{u}s</option>)}</Select></div>
          </Field>
          <Field label="Notify ahead">
            <div className="flex gap-1.5"><Input type="number" min={0} value={aheadN} onChange={(e) => setAheadN(Number(e.target.value) || 0)} className="w-16" />
              <Select value={aheadU} onChange={(e) => setAheadU(e.target.value as Unit['unit'])}>{UNITS.slice(0, 3).map((u) => <option key={u} value={u}>{u}s</option>)}</Select></div>
          </Field>
        </div>
        <Field label="Persons involved"><PeoplePicker value={personIds} onChange={setPersonIds} /></Field>
        <Button variant="primary" disabled={!title.trim() || !date} onClick={add}><Plus size={16} />Add to tickler</Button>
        <p className="text-xs text-muted">On the notify date, the item drops into your In-basket so it gets processed — then it rolls forward if it recurs.</p>
      </Card>
      <Section title="Tickler file" count={ticklers.length} className="mb-0">
        {ticklers.length === 0 ? <Empty note="empty file" title="Nothing in the tickler yet." /> : (
          <Card className="divide-y divide-line">
            {ticklers.map((t) => (
              <div key={t.id} className="group flex items-start gap-3 px-3.5 py-3">
                <Bell size={16} className="mt-0.5 text-amber shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{t.title}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <Chip tone="ink">{fmtDate(t.date, { weekday: true })} · {relDate(t.date)}</Chip>
                    {t.recur && <Chip><Repeat size={11} />every {unitLabel(t.recur)}</Chip>}
                    {t.notifyAhead && <Chip>notify {unitLabel(t.notifyAhead)} ahead</Chip>}
                    {t.personIds.map((id) => { const p = people.find((x) => x.id === id); return p ? <a key={id} href={`#/people/${id}`}><Chip>{p.name}</Chip></a> : null })}
                  </div>
                </div>
                <IconButton label="Delete" onClick={() => store().remove('ticklers', t.id, t.title)} className="sm:opacity-0 group-hover:opacity-100"><Trash2 size={16} /></IconButton>
              </div>
            ))}
          </Card>
        )}
      </Section>
    </div>
  )
}

/** "Retrospective calendar archive / log" — what actually happened, day by day. */
function Log() {
  const data = useStore()
  const days = Array.from({ length: 30 }, (_, i) => addDays(today(), -i))
  const rows = days.map((d) => ({
    d,
    done: data.actions.filter((a) => a.doneAt && toDateStr(new Date(a.doneAt)) === d),
    received: data.waiting.filter((w) => w.receivedAt && toDateStr(new Date(w.receivedAt)) === d),
    projects: data.projects.filter((p) => p.completedAt && toDateStr(new Date(p.completedAt)) === d),
    meetings: data.meetings.filter((m) => m.date === d && m.status === 'occurred'),
    note: data.dayNotes[d],
    theme: data.dayThemes[d],
  })).filter((r) => r.done.length || r.received.length || r.projects.length || r.meetings.length || r.note)
  if (!rows.length) return <Empty note="nothing logged" title="Completed items will appear here as a running archive." />
  return (
    <div className="relative ml-3 border-l-2 border-dashed border-line pl-5 space-y-5">
      {rows.map((r) => (
        <div key={r.d} className="relative">
          <span className="absolute -left-[27px] top-1 grid place-items-center size-4 rounded-full bg-surface border-2 border-ink"><History size={8} className="text-ink" /></span>
          <button onClick={() => go(`/calendar/${r.d}`)} className="text-sm font-semibold hover:text-ink">{fmtDate(r.d, { weekday: true })} <span className="font-normal text-muted">· {relDate(r.d)}</span>{r.theme && <span className="ml-2 font-hand text-lg text-red">{r.theme}</span>}</button>
          <Card className="mt-2 p-3 space-y-1.5">
            {r.projects.map((p) => <div key={p.id} className="text-sm"><Chip tone="green">project done</Chip> {p.title}</div>)}
            {r.meetings.map((m) => <div key={m.id} className="text-sm"><Chip tone="ink">meeting</Chip> {m.title}</div>)}
            {r.done.map((a) => <div key={a.id} className="text-sm text-muted">✓ {a.title}</div>)}
            {r.received.map((w) => <div key={w.id} className="text-sm text-muted">⟵ received: {w.title}</div>)}
            {r.note && <p className="font-hand text-lg leading-snug text-green">{r.note}</p>}
          </Card>
        </div>
      ))}
    </div>
  )
}
