import { useState, type ReactNode } from 'react'
import { AlertTriangle, ArrowRight, Check, ChevronDown, PartyPopper, RefreshCw, Workflow } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { addDays, dayNum, dow, fmtDate, relDate, today, toDateStr } from '../lib/dates'
import { daysSinceReview, available, projectHasNext, upcomingRange, dayView } from '../lib/selectors'
import { ActionList } from '../components/ActionRow'
import { SomedayRow } from './Someday'
import { Button, Card, CheckCircle, Chip, Hand, Input, PageHeader, Textarea, cx } from '../components/ui'
import { go } from '../lib/router'

function Step({ k, n, title, prompts, children }: { k: string; n: number; title: string; prompts?: string[]; children?: ReactNode }) {
  const done = useStore((s) => !!s.review.done[k])
  const [open, setOpen] = useState(false)
  return (
    <Card className={cx('overflow-hidden transition', done && 'opacity-70')}>
      <div className="flex items-center gap-3 px-4 py-3">
        <CheckCircle checked={done} label={`Mark “${title}” reviewed`} onChange={() => { store().setReviewStep(k, !done); if (!done) setOpen(false) }} />
        <button onClick={() => setOpen((o) => !o)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="text-xs font-semibold tabular-nums text-muted">{String(n).padStart(2, '0')}</span>
          <span className="min-w-0 flex-1">
            <span className={cx('block font-semibold', done && 'line-through')}>{title}</span>
            {prompts && <span className="block truncate font-display text-[12.5px] font-semibold uppercase tracking-[.06em] text-ink">{prompts.join(' · ')}</span>}
          </span>
          <ChevronDown size={18} className={cx('text-muted transition', open && 'rotate-180')} />
        </button>
      </div>
      {open && children && <div className="border-t border-line bg-surface-2/30 p-4 anim-fade">{children}</div>}
    </Card>
  )
}

export function Review() {
  const data = useStore()
  const s = store()
  const since = daysSinceReview(data)
  const [dump, setDump] = useState('')
  const [nextFor, setNextFor] = useState<Record<string, string>>({})
  const [finished, setFinished] = useState(false)
  const t = today()
  const lastDate = data.settings.lastReviewAt ? toDateStr(new Date(data.settings.lastReviewAt)) : addDays(t, -7)
  const pastDays = Array.from({ length: Math.min(14, Math.max(1, Math.abs(Math.round((Date.parse(t) - Date.parse(lastDate)) / 86400000)))) }, (_, i) => addDays(t, -(i + 1)))
  const active = data.projects.filter((p) => p.status === 'active')
  const openWaiting = data.waiting.filter((w) => !w.receivedAt)
  const actions = available(data)

  const STEPS = ['dump', 'inbox', 'past', 'today', 'projects', 'waiting', 'routines', 'upcoming', 'next', 'someday', 'areas', 'horizons']
  const doneCount = STEPS.filter((k) => data.review.done[k]).length

  if (finished) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-center anim-rise">
        <div>
          <span className="mx-auto grid place-items-center size-16 rounded-3xl bg-green text-on-ink mb-4 anim-pop"><PartyPopper size={30} /></span>
          <h1 className="text-3xl font-semibold tracking-tight">You’re current.</h1>
          <Hand className="mt-1 block text-2xl">head clear, system trusted</Hand>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">Everything has been reviewed. Next de-brief due {fmtDate(addDays(t, 7), { weekday: true })}.</p>
          <Button className="mt-6" variant="primary" onClick={() => go('/')}>Back to today</Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageHeader kicker="reflect" title="Weekly De-brief" icon={<RefreshCw size={26} />}
        subtitle={<>Get clear, get current, get creative. {since === null ? 'First one — welcome.' : <>Last de-brief: <b className="text-fg">{since} day{since === 1 ? '' : 's'} ago</b>.</>}</>} />

      <div className="sticky top-14 lg:top-0 z-20 -mx-4 mb-5 bg-bg/85 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-2xl no-print">
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-green transition-all duration-500" style={{ width: `${(doneCount / STEPS.length) * 100}%` }} /></div>
          <span className="text-[13px] font-medium tabular-nums">{doneCount}/{STEPS.length}</span>
          <Button size="sm" variant={doneCount === STEPS.length ? 'green' : 'secondary'} onClick={() => {
            // A weekly review covers every project on a weekly (or shorter) cadence.
            const stamp = new Date().toISOString()
            data.projects.filter((p) => p.status === 'active' && (p.reviewEveryDays ?? 7) <= 7).forEach((p) => s.patch('projects', p.id, { lastReviewedAt: stamp }))
            s.finishReview(); setFinished(true)
          }}><Check size={14} />Finish</Button>
        </div>
      </div>

      <div className="space-y-2.5">
        <Hand tone="green" className="block px-1 text-xl">get clear</Hand>
        <Step k="dump" n={1} title="Data dump" prompts={['anything new on your mind?']}>
          <Textarea value={dump} onChange={(e) => setDump(e.target.value)} placeholder="One thought per line…" />
          <Button className="mt-2" size="sm" variant="primary" disabled={!dump.trim()} onClick={() => { s.capture(dump, 'review'); setDump(''); s.toast('Added to In') }}>Add to In</Button>
        </Step>
        <Step k="inbox" n={2} title="Process in-basket" prompts={['online', 'desk / briefcase / pockets check']}>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-semibold tabular-nums">{data.inbox.length}</span>
            <span className="text-sm text-muted">item{data.inbox.length === 1 ? '' : 's'} waiting. Also gather loose papers, receipts, notes and voice memos.</span>
            {data.inbox.length > 0 && <Button size="sm" variant="primary" className="ml-auto" onClick={() => go('/process')}><Workflow size={14} />Process</Button>}
          </div>
        </Step>
        <Step k="past" n={3} title="Review daily pages since last de-brief" prompts={['add notes', 'archive']}>
          <div className="space-y-2">
            {pastDays.map((d) => {
              const v = dayView(data, d)
              const leftover = [...v.timeSpecific, ...v.daySpecific]
              return (
                <div key={d} className="flex gap-3 text-sm">
                  <span className="w-16 shrink-0 text-muted">{dow(d)} {dayNum(d)}</span>
                  <div className="min-w-0 flex-1">
                    {v.doneToday.length > 0 && <div className="text-muted">✓ {v.doneToday.map((a) => a.title).join(' · ')}</div>}
                    {leftover.length > 0 && <div className="text-red">Not done: {leftover.map((a) => a.title).join(' · ')}</div>}
                    {v.note && <div className="font-hand text-lg leading-tight text-green">{v.note}</div>}
                    {!v.doneToday.length && !leftover.length && !v.note && <span className="text-muted/60">—</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </Step>

        <Hand tone="green" className="block px-1 pt-3 text-xl">get current</Hand>
        <Step k="today" n={4} title="Today’s calendar — OK?">
          {(() => { const v = dayView(data, t); return <p className="text-sm">{v.timeSpecific.length} time-specific, {v.daySpecific.length} day-specific, {v.dueBy.length} due, {v.meetings.length} meeting{v.meetings.length === 1 ? '' : 's'}. <a href="#/" className="text-ink font-medium">Open today →</a></p> })()}
        </Step>
        <Step k="projects" n={5} title="Project review" prompts={['done?', 'new to add?', 'next action on each?']}>
          <div className="space-y-2">
            {active.map((p) => {
              const has = projectHasNext(data, p.id)
              return (
                <div key={p.id} className="rounded-xl border border-line bg-surface p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={`#/projects/${p.id}`} className="flex-1 font-medium hover:text-ink">{p.title}</a>
                    {!has && <Chip tone="red"><AlertTriangle size={11} />no next action</Chip>}
                    <Button size="sm" variant="ghost" onClick={() => { s.patch('projects', p.id, { status: 'done', completedAt: new Date().toISOString() }); s.toast('Project complete') }}>Done</Button>
                    <Button size="sm" variant="ghost" onClick={() => s.patch('projects', p.id, { status: 'someday' })}>Someday</Button>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Input value={nextFor[p.id] ?? ''} onChange={(e) => setNextFor((x) => ({ ...x, [p.id]: e.target.value }))} onKeyDown={(e) => { if (e.key === 'Enter' && nextFor[p.id]?.trim()) { s.newAction({ title: nextFor[p.id].trim(), projectId: p.id, areaId: p.areaId }); setNextFor((x) => ({ ...x, [p.id]: '' })) } }} placeholder={has ? `Next: ${data.actions.find((a) => a.projectId === p.id && !a.doneAt)?.title}` : 'What’s the next action?'} className="h-9" />
                  </div>
                </div>
              )
            })}
            {!active.length && <p className="text-sm text-muted">No active projects.</p>}
            <Button size="sm" variant="soft" onClick={() => go('/projects')}>New project <ArrowRight size={14} /></Button>
          </div>
        </Step>
        <Step k="waiting" n={6} title="Waiting-for review" prompts={["rec'd?", 'new?', 'next actions on any?']}>
          <ul className="space-y-1.5">
            {openWaiting.map((w) => (
              <li key={w.id} className="flex items-center gap-2 text-sm">
                <CheckCircle checked={false} label="Received" onChange={() => s.patch('waiting', w.id, { receivedAt: new Date().toISOString() })} />
                <span className="flex-1">{w.title} <span className="text-muted">· {data.people.find((p) => p.id === w.personId)?.name}</span></span>
                {w.expectedBy && <Chip tone={w.expectedBy < t ? 'red' : 'muted'}>{relDate(w.expectedBy)}</Chip>}
                <Button size="sm" variant="ghost" onClick={() => { s.newAction({ title: `Follow up with ${data.people.find((p) => p.id === w.personId)?.name ?? 'them'} re: ${w.title}`, contextId: 'ctx-calls', personIds: w.personId ? [w.personId] : [], projectId: w.projectId }); s.toast('Follow-up action added') }}>Follow up</Button>
              </li>
            ))}
            {!openWaiting.length && <p className="text-sm text-muted">Nothing outstanding.</p>}
          </ul>
        </Step>
        <Step k="routines" n={7} title="Routines / responsibilities / checklists" prompts={['ok?', 'next actions?', 'additions?']}>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.areas.map((a) => (
              <div key={a.id}>
                <div className="text-sm font-semibold" style={{ color: a.color }}>{a.title}</div>
                <ul className="mt-1 text-sm text-muted">{a.routines.length ? a.routines.map((r) => <li key={r.id}>• {r.text}</li>) : <li>—</li>}</ul>
              </div>
            ))}
            {data.lists.filter((l) => l.kind === 'checklist').map((l) => <a key={l.id} href={`#/reference/${l.id}`} className="text-sm text-ink">☑ {l.title}</a>)}
          </div>
        </Step>
        <Step k="upcoming" n={8} title="Upcoming calendar review" prompts={['additions / changes?', 'preparation required?', 'day themes / locations updated?']}>
          <div className="space-y-1.5">
            {upcomingRange(14, addDays(t, 1)).map((d) => {
              const v = dayView(data, d)
              const items = [...v.meetings.map((m) => m.title), ...v.timeSpecific.map((a) => a.title), ...v.daySpecific.map((a) => a.title), ...v.ticklers.map((x) => `⏰ ${x.title}`), ...v.specials.map((x) => `🎂 ${x.person.name}`)]
              return (
                <div key={d} className="flex items-center gap-3 text-sm">
                  <span className="w-16 shrink-0 text-muted">{dow(d)} {dayNum(d)}</span>
                  <span className="min-w-0 flex-1 truncate">{items.join(' · ') || <span className="text-muted/50">—</span>}</span>
                  <input key={d + (data.dayThemes[d] ?? '')} defaultValue={data.dayThemes[d] ?? ''} onBlur={(e) => s.setDayTheme(d, e.target.value)} placeholder="theme" className="h-7 w-24 rounded-md bg-transparent px-1.5 text-right font-hand text-[16px] text-red outline-none placeholder:text-muted/50 focus:bg-surface" />
                </div>
              )
            })}
          </div>
        </Step>
        <Step k="next" n={9} title="Next actions review" prompts={['done?', 'new?']}>
          <ActionList items={actions} compact />
        </Step>

        <Hand tone="green" className="block px-1 pt-3 text-xl">get creative</Hand>
        <Step k="someday" n={10} title="Someday / maybe review" prompts={['activate anything?', 'delete anything?']}>
          <Card className="divide-y divide-line">{data.someday.map((x) => <SomedayRow key={x.id} s={x} />)}{!data.someday.length && <p className="p-3 text-sm text-muted">Empty.</p>}</Card>
        </Step>
        <Step k="areas" n={11} title="Focus area reviews" prompts={['in balance?', 'any area neglected?']}>
          <div className="grid gap-2 sm:grid-cols-2">
            {data.areas.map((a) => {
              const n = data.projects.filter((p) => p.areaId === a.id && p.status === 'active').length
              return (
                <a key={a.id} href={`#/areas/${a.id}`} className="rounded-xl border border-line bg-surface p-3 hover:border-muted">
                  <div className="flex items-center gap-2 font-semibold"><span className="size-2 rounded-full" style={{ background: a.color }} />{a.title}<span className={cx('ml-auto text-xs font-normal', n ? 'text-muted' : 'text-amber')}>{n} active project{n === 1 ? '' : 's'}</span></div>
                  {a.goals && <p className="mt-1 line-clamp-2 text-[13px] text-muted">{a.goals}</p>}
                </a>
              )
            })}
          </div>
        </Step>
        <Step k="horizons" n={12} title="Higher horizons (as needed)" prompts={['goals still right?', 'vision still pulling?', 'purpose clear?']}>
          <p className="text-sm text-muted">Not every week, but when your goals, vision or purpose feel stale, check them. {data.goals.filter((g) => !g.doneAt).length} open goal{data.goals.filter((g) => !g.doneAt).length === 1 ? '' : 's'}. {data.horizons.reviewedAt ? `Last looked at ${relDate(data.horizons.reviewedAt.slice(0, 10))}.` : 'Never reviewed.'}</p>
          <a href="#/horizons" className="mt-2 inline-block text-sm font-medium text-ink">Open Horizons of Focus →</a>
        </Step>
      </div>
    </>
  )
}
