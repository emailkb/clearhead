import { useState } from 'react'
import { ArrowRight, Compass, Inbox, Plus, Sparkles, Sprout, Waves, Workflow } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { available, dayLoad, dayView, projectsDueReview, sortActions } from '../lib/selectors'
import { dayNum, dow, fmtDate, today, weekDays, addDays } from '../lib/dates'
import { ui } from '../lib/ui'
import { DayPanel } from '../components/DayPanel'
import { Flags, MissedCalendarCoach } from '../components/Coaching'
import { ActionList } from '../components/ActionRow'
import { Button, Card, Hand, IconButton, PageHeader, Section, cx } from '../components/ui'
import { ChevronLeft, ChevronRight } from 'lucide-react'

function greeting() {
  const h = new Date().getHours()
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export function WeekStrip({ selected, onSelect }: { selected: string; onSelect: (d: string) => void }) {
  const data = useStore()
  const days = weekDays(selected)
  const t = today()
  return (
    <div className="flex items-center gap-1">
      <IconButton label="Previous week" onClick={() => onSelect(addDays(selected, -7))}><ChevronLeft size={18} /></IconButton>
      <div className="grid flex-1 grid-cols-7 gap-1">
        {days.map((d) => {
          const load = dayLoad(data, d)
          const sel = d === selected
          return (
            <button
              key={d}
              onClick={() => onSelect(d)}
              className={cx(
                'relative flex flex-col items-center rounded-2xl py-2 transition',
                sel ? 'bg-ink text-on-ink shadow-md shadow-ink/25' : 'hover:bg-surface',
                d === t && !sel && 'ring-2 ring-red/60',
              )}
            >
              <span className={cx('text-[10.5px] font-semibold uppercase tracking-wider', sel ? 'opacity-80' : 'text-muted')}>{dow(d)}</span>
              <span className="text-lg font-semibold tabular-nums leading-tight">{dayNum(d)}</span>
              {data.dayThemes[d] && <span className={cx('max-w-full truncate px-1 font-hand text-[13px] leading-none', sel ? 'text-on-ink/90' : 'text-red')}>{data.dayThemes[d]}</span>}
              <span className="mt-0.5 flex h-1.5 gap-0.5">
                {Array.from({ length: Math.min(load, 4) }).map((_, i) => <span key={i} className={cx('size-1.5 rounded-full', sel ? 'bg-white/80' : 'bg-green')} />)}
              </span>
            </button>
          )
        })}
      </div>
      <IconButton label="Next week" onClick={() => onSelect(addDays(selected, 7))}><ChevronRight size={18} /></IconButton>
    </div>
  )
}

/**
 * The threefold nature of work (David Allen): at any moment you are doing work as it shows up,
 * doing predefined work, or defining work. Each panel shows where you stand and the one move that helps.
 */
function ThreeFold() {
  const data = useStore()
  const avail = available(data).length
  const v = dayView(data, today())
  const onCal = v.timeSpecific.length + v.daySpecific.length + v.meetings.length
  const toProcess = data.inbox.length
  const toReview = projectsDueReview(data).length
  const Panel = ({ tone, title, body, children }: { tone: 'lime' | 'act' | 'ink'; title: string; body: React.ReactNode; children: React.ReactNode }) => (
    <div className={cx('flex flex-col rounded-2xl p-3.5 sm:p-4', tone === 'lime' ? 'bg-green-soft' : tone === 'act' ? 'bg-act-soft' : 'bg-ink-soft')}>
      <div className={cx('font-display text-[14px] font-bold uppercase tracking-[.08em]', tone === 'lime' ? 'text-green' : tone === 'act' ? 'text-act' : 'text-ink')}>{title}</div>
      <div className="mt-1 flex-1 text-[13px] leading-snug text-fg/85">{body}</div>
      <div className="mt-3">{children}</div>
    </div>
  )
  return (
    <section className="mb-6" aria-label="Threefold nature of work">
      <div className="grid gap-2.5 sm:grid-cols-3">
        {Panel({ tone: 'lime', title: 'Unplanned work', body: <>Something just showed up? Capture it, and do it now only if it really beats everything else on your lists.</>, children: <Button size="sm" variant="lime" onClick={() => ui().set({ captureOpen: true })}><Plus size={14} />Capture it</Button> })}
        {Panel({ tone: 'act', title: 'Predefined work', body: <><b className="tabular-nums">{avail}</b> next action{avail === 1 ? '' : 's'} ready{onCal ? <> · <b className="tabular-nums">{onCal}</b> on today’s calendar</> : null}. Your lists are complete enough to trust.</>, children: <a href="#/engage"><Button size="sm" variant="primary"><Compass size={14} />What now?</Button></a> })}
        {Panel({ tone: 'ink', title: 'Defining work', body: <><b className="tabular-nums">{toProcess}</b> in the in-basket · <b className="tabular-nums">{toReview}</b> project{toReview === 1 ? '' : 's'} due for review. Clarifying keeps the rest trustworthy.</>, children: <a href={toProcess ? '#/process' : '#/projects/review'}><Button size="sm" variant="teal"><Workflow size={14} />{toProcess ? 'Process' : 'Review projects'}</Button></a> })}
      </div>
    </section>
  )
}

function Welcome() {
  return (
    <Card className="relative overflow-hidden p-6 sm:p-8 mb-6 anim-rise">
      <div className="absolute -right-10 -top-10 size-48 rounded-full bg-ink-soft blur-2xl opacity-70" />
      <div className="relative">
        <span className="grid place-items-center size-11 rounded-2xl bg-ink text-on-ink mb-4"><Waves size={22} /></span>
        <h2 className="text-2xl font-semibold tracking-tight">A place for everything that has your attention.</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Clearhead is a trusted system built on five moves: <b className="text-fg">capture</b> what’s on your mind,
          <b className="text-fg"> clarify</b> what each thing means, <b className="text-fg">organize</b> the results,
          <b className="text-fg"> reflect</b> weekly, then <b className="text-fg">engage</b> with confidence. Everything stays on this device.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => { store().setSettings({ onboarded: true }); ui().set({ captureOpen: true }) }}><Inbox size={16} />Start with a mind sweep</Button>
          <a href="#/habits"><Button variant="secondary" onClick={() => store().setSettings({ onboarded: true })}><Sprout size={16} />Follow the 10 moves</Button></a>
          <Button variant="secondary" onClick={() => store().loadSample()}><Sparkles size={16} />Explore with sample data</Button>
        </div>
      </div>
    </Card>
  )
}

export function Today() {
  const [selected, setSelected] = useState(today())
  const onboarded = useStore((s) => s.settings.onboarded)
  const isSample = useStore((s) => !!s.settings.sample)
  const data = useStore()
  const menu = sortActions(available(data).filter((a) => a.dateKind !== 'startBy'), 'priority', data).slice(0, 6)
  const t = today()
  return (
    <>
      <PageHeader kicker={fmtDate(t, { weekday: true })} title={greeting()} subtitle="Here’s your current view — flags first, then the day, then your menu of options." />
      {!onboarded && <Welcome />}
      {isSample && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-ink/40 bg-ink-soft/50 px-4 py-2.5 text-[13px] anim-rise">
          <Sparkles size={16} className="text-ink shrink-0" />
          <span className="flex-1 min-w-48"><b>Sample week.</b> These projects, people and actions are examples, so explore and change anything. Clear them when you’re ready to use Clearhead for real.</span>
          <Button size="sm" variant="secondary" onClick={() => store().resetAll()}>Clear sample data</Button>
        </div>
      )}
      <div className="space-y-2 mb-6">
        <MissedCalendarCoach />
        <Flags />
      </div>
      <ThreeFold />
      <Section title={selected === t ? 'Only on today' : `Only on ${fmtDate(selected, { weekday: true })}`} right={selected !== t ? <Button size="sm" variant="ghost" onClick={() => setSelected(t)}>Back to today</Button> : <a href="#/calendar" className="text-[13px] font-medium text-ink">Calendar</a>}>
        <div className="mb-3"><WeekStrip selected={selected} onSelect={setSelected} /></div>
        <DayPanel date={selected} />
      </Section>
      <Section title="Your menu — next actions" right={<a href="#/next" className="inline-flex items-center gap-1 text-[13px] font-medium text-ink">All <ArrowRight size={14} /></a>}>
        <ActionList items={menu} empty={<Card className="p-6 text-center text-sm text-muted">No next actions yet. Process your in-basket to create some.</Card>} />
        <p className="mt-2 px-1 text-xs text-muted"><Hand className="text-base">choose by</Hand> context → time available → energy → priority.</p>
      </Section>
    </>
  )
}
