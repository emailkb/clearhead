import { useShallow } from 'zustand/react/shallow'
import { useState } from 'react'
import { ArrowRight, CalendarClock, Flag, X } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { daysSinceReview, missedCalendar, overdueWaiting, projectsWithoutNext, somedayDue } from '../lib/selectors'
import { addDays, fmtDate, today } from '../lib/dates'
import type { Action } from '../lib/types'
import type { CARDS } from '../lib/cards'
import { Button, Card, Hand, Input, cx } from './ui'

/** One principle from the GTD card deck. */
export function Principle({ c, label }: { c: (typeof CARDS)[number]; label?: string }) {
  return (
    <Card className="p-4">
      {label && <Hand tone="green" className="mb-1 block text-base">{label}</Hand>}
      <div className="text-sm font-semibold">{c.title}</div>
      <p className="mt-0.5 text-[13px] text-muted">{c.text}</p>
    </Card>
  )
}

/** Red flags from the "Initial / Current View" sketch. */
export function Flags() {
  const inbox = useStore((s) => s.inbox.length)
  const noNext = useStore((s) => projectsWithoutNext(s).length)
  const lateWaiting = useStore((s) => overdueWaiting(s).length)
  const someday = useStore((s) => somedayDue(s).length)
  const sinceReview = useStore((s) => daysSinceReview(s))
  const flags: { text: React.ReactNode; href: string; tone: 'red' | 'amber' | 'ink' }[] = []
  if (inbox) flags.push({ text: <>You have <b>{inbox}</b> item{inbox > 1 ? 's' : ''} to process in your in-basket</>, href: '#/process', tone: 'red' })
  if (noNext) flags.push({ text: <>You have <b>{noNext}</b> project{noNext > 1 ? 's' : ''} with no next action defined</>, href: '#/projects/stalled', tone: 'red' })
  if (lateWaiting) flags.push({ text: <><b>{lateWaiting}</b> waiting-for item{lateWaiting > 1 ? 's are' : ' is'} past the expected date — time to nudge</>, href: '#/waiting', tone: 'amber' })
  if (someday) flags.push({ text: <><b>{someday}</b> someday/maybe idea{someday > 1 ? 's are' : ' is'} ready to reconsider</>, href: '#/someday', tone: 'ink' })
  if (sinceReview === null || sinceReview >= 7) flags.push({ text: sinceReview === null ? <>You haven’t done a weekly de-brief yet</> : <>Last weekly de-brief was <b>{sinceReview} days</b> ago</>, href: '#/review', tone: 'amber' })
  if (!flags.length) return null
  return (
    <div className="card overflow-hidden rounded-2xl border border-line bg-surface shadow-card divide-y divide-line anim-rise">
      {flags.map((f, i) => (
        <a key={i} href={f.href} className="group flex items-center gap-3 px-4 py-2.5 transition hover:bg-surface-2/60">
          <Flag size={15} className={cx('shrink-0', f.tone === 'red' ? 'text-red' : f.tone === 'amber' ? 'text-amber' : 'text-ink')} fill="currentColor" fillOpacity={0.15} />
          <span className="flex-1 text-[14px]">{f.text}</span>
          <ArrowRight size={15} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-fg" />
        </a>
      ))}
    </div>
  )
}

/** Coaching message sketch: calendar is for things that expire only. */
export function MissedCalendarCoach() {
  const missed = useStore(useShallow((s) => missedCalendar(s)))
  if (!missed.length) return null
  return (
    <div className="space-y-2">
      {missed.slice(0, 3).map((a) => <MissedCard key={a.id} a={a} />)}
      {missed.length > 3 && <p className="px-1 text-xs text-muted">+{missed.length - 3} more missed calendar items</p>}
    </div>
  )
}

function MissedCard({ a }: { a: Action }) {
  const [resched, setResched] = useState(false)
  const [date, setDate] = useState(addDays(today(), 1))
  const s = store()
  return (
    <div className="card rounded-2xl border border-red/30 bg-red-soft/60 p-4 anim-rise">
      <div className="flex items-start gap-3">
        <span className="grid place-items-center size-8 shrink-0 rounded-xl bg-red text-on-ink"><CalendarClock size={16} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm"><b>Previous calendar item not completed:</b> “{a.title}” ({fmtDate(a.date!)})</p>
          <p className="mt-1 text-[13px] text-muted">The calendar is for things that <i>expire</i>. We’ll move this to your ongoing Next Actions list — unless you cancel or reschedule it.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" onClick={() => { s.patch('actions', a.id, { dateKind: 'asap', date: undefined, time: undefined }); s.toast('Moved to Next Actions') }}><ArrowRight size={14} />Move to Next Actions</Button>
            <Button size="sm" variant="secondary" onClick={() => s.patch('actions', a.id, { doneAt: new Date().toISOString() })}>Actually, it’s done</Button>
            {!resched ? (
              <Button size="sm" variant="secondary" onClick={() => setResched(true)}>Re-schedule…</Button>
            ) : (
              <span className="flex items-center gap-1.5">
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-8 w-40" aria-label="When?" />
                <Button size="sm" variant="secondary" onClick={() => { s.patch('actions', a.id, { date }); s.toast(`Re-scheduled to ${fmtDate(date)}`) }}>Set</Button>
              </span>
            )}
            <Button size="sm" variant="ghost" className="text-red" onClick={() => s.remove('actions', a.id, a.title)}><X size={14} />Cancel it</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
