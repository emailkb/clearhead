import { useEffect, useMemo, useState } from 'react'
import { Check, Compass, Pause, Play, Shuffle, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { available } from '../lib/selectors'
import { today } from '../lib/dates'
import type { Action, Energy, ID } from '../lib/types'
import { completeAction, DateBadge } from '../components/ActionRow'
import { ui } from '../lib/ui'
import { Button, Card, Chip, Empty, Hand, PageHeader, cx } from '../components/ui'
import { CriteriaFunnel } from '../components/Diagrams'

const TIMES = [5, 15, 30, 60, 120]
const ENERGY: { v: Energy; label: string; hint: string }[] = [
  { v: 'low', label: 'Low', hint: 'tired, between things' },
  { v: 'med', label: 'Medium', hint: 'steady' },
  { v: 'high', label: 'High', hint: 'fresh, focused' },
]
const energyRank = { low: 0, med: 1, high: 2 } as const

/**
 * Score for the fourth criterion, priority, once context/time/energy have filtered the list:
 * deadlines first (overdue → today → soon), then explicit priority, then "start by" dates, then age.
 */
export function rankScore(a: Action, ref: string): number {
  let s = 0
  if (a.dateKind === 'by' && a.date) s += a.date < ref ? 400 : a.date === ref ? 300 : Math.max(0, 200 - (Date.parse(a.date) - Date.parse(ref)) / 86_400_000 * 20)
  if (a.dateKind === 'startBy' && a.date && a.date <= ref) s += 120
  if (a.priority) s += (4 - a.priority) * 60
  s += Math.min(30, (Date.parse(ref) - Date.parse(a.createdAt.slice(0, 10))) / 86_400_000) // gentle nudge for old items
  return s
}

function Focus({ a, onExit }: { a: Action; onExit: () => void }) {
  const [secs, setSecs] = useState(0)
  const [run, setRun] = useState(true)
  useEffect(() => { if (!run) return; const t = setInterval(() => setSecs((x) => x + 1), 1000); return () => clearInterval(t) }, [run])
  const target = (a.minutes ?? 25) * 60
  const pct = Math.min(1, secs / target)
  return (
    <Card className="mx-auto max-w-xl p-6 text-center anim-rise">
      <Hand className="text-xl">focus</Hand>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-balance">{a.title}</h2>
      <div className="mt-2 flex justify-center"><DateBadge a={a} /></div>
      <div className="mx-auto mt-6 h-2 max-w-sm overflow-hidden rounded-full bg-surface-2"><div className={cx('h-full rounded-full transition-all', pct >= 1 ? 'bg-amber' : 'bg-green')} style={{ width: `${pct * 100}%` }} /></div>
      <div className="mt-2 text-4xl font-semibold tabular-nums">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</div>
      <div className="text-xs text-muted">of {Math.round(target / 60)} min {a.minutes ? 'estimated' : '(default 25)'}</div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button variant="green" size="lg" onClick={() => { completeAction(a); onExit() }}><Check size={18} />Done</Button>
        <Button variant="secondary" size="lg" onClick={() => setRun((r) => !r)}>{run ? <Pause size={18} /> : <Play size={18} />}{run ? 'Pause' : 'Resume'}</Button>
        <Button variant="ghost" size="lg" onClick={onExit}><X size={18} />Stop</Button>
      </div>
    </Card>
  )
}

/** Engage: Allen's four-criteria model — context → time available → energy → priority. */
export function Engage() {
  const data = useStore()
  const [ctx, setCtx] = useState<ID | 'any'>('any')
  const [time, setTime] = useState<number>(30)
  const [energy, setEnergy] = useState<Energy>('med')
  const [skip, setSkip] = useState<ID[]>([])
  const [focusId, setFocusId] = useState<ID | null>(null)
  const ref = today()
  const all = available(data)
  const counts = useMemo(() => {
    const m = new Map<string, number>()
    all.forEach((a) => m.set(a.contextId ?? '', (m.get(a.contextId ?? '') ?? 0) + 1))
    return m
  }, [all])

  const byContext = ctx === 'any' ? all : all.filter((a) => a.contextId === ctx)
  const byTime = byContext.filter((a) => (a.minutes ?? 15) <= time)
  const byEnergy = byTime.filter((a) => energyRank[a.energy ?? 'med'] <= energyRank[energy])
  const ranked = [...byEnergy].sort((a, b) => rankScore(b, ref) - rankScore(a, ref)).filter((a) => !skip.includes(a.id))
  const pick = ranked[0]
  const focus = data.actions.find((a) => a.id === focusId && !a.doneAt)

  if (focus) return <><PageHeader kicker="engage" title="What now?" icon={<Compass size={26} />} /><Focus a={focus} onExit={() => setFocusId(null)} /></>

  const Step = ({ n, q, children }: { n: number; q: string; children: React.ReactNode }) => (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
      <div className="flex w-44 shrink-0 items-center gap-2 pt-1"><span className="grid size-6 place-items-center rounded-full bg-ink text-[12px] font-semibold text-on-ink">{n}</span><span className="text-sm font-semibold">{q}</span></div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )

  return (
    <>
      <PageHeader kicker="engage" title="What now?" icon={<Compass size={26} />}
        subtitle="Choose the way David Allen suggests: first where you are, then how much time you have, then how much energy, and only then priority. Each answer narrows the list." />

      <div className="mb-5 grid items-start gap-4 md:grid-cols-[1fr_270px]">
      <Card className="space-y-4 p-4">
        {Step({ n: 1, q: 'Where are you?', children: (
          <>
            <Chip active={ctx === 'any'} onClick={() => setCtx('any')}>Anywhere · {all.length}</Chip>
            {data.contexts.filter((c) => counts.get(c.id)).map((c) => <Chip key={c.id} active={ctx === c.id} onClick={() => setCtx(c.id)}>{c.emoji} {c.name} · {counts.get(c.id)}</Chip>)}
          </>
        ) })}
        {Step({ n: 2, q: 'Time available?', children: TIMES.map((m) => <Chip key={m} active={time === m} onClick={() => setTime(m)}>{m < 60 ? `${m} min` : `${m / 60} h`}</Chip>) })}
        {Step({ n: 3, q: 'Energy?', children: ENERGY.map((e) => <Chip key={e.v} active={energy === e.v} onClick={() => setEnergy(e.v)}>{e.label} <span className="opacity-70">· {e.hint}</span></Chip>) })}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3 text-[12.5px] text-muted md:hidden">
          <span className="tabular-nums">{byContext.length} here</span>→<span className="tabular-nums">{byTime.length} fit the time</span>→<span className="tabular-nums">{byEnergy.length} fit your energy</span>→<b className="text-act">then priority</b>
        </div>
      </Card>
      <Card className="hidden p-4 md:block">
        <CriteriaFunnel total={all.length} steps={[
          { label: 'Context', q: 'What can I do here?', count: byContext.length },
          { label: 'Time available', q: 'What fits the time I have?', count: byTime.length },
          { label: 'Energy', q: 'What do I have the energy for?', count: byEnergy.length },
        ]} />
      </Card>
      </div>

      {!pick ? (
        <Empty note="nothing fits" title={all.length ? 'Nothing matches those answers. Try more time, more energy, or another context, or do some defining work: process the in-basket.' : 'No next actions yet. Process your in-basket to create some.'} />
      ) : (
        <>
          <Card className="mb-4 overflow-hidden border-ink/40 p-5 anim-rise">
            <Hand className="text-lg">suggested</Hand>
            <div className="mt-1 text-xl font-semibold tracking-tight">{pick.title}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <DateBadge a={pick} />
              {pick.minutes && <Chip>{pick.minutes} min</Chip>}
              {pick.priority && <Chip tone={pick.priority === 1 ? 'red' : 'muted'}>P{pick.priority}</Chip>}
              {data.projects.find((p) => p.id === pick.projectId) && <Chip tone="ink">{data.projects.find((p) => p.id === pick.projectId)!.title}</Chip>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => setFocusId(pick.id)}><Play size={16} />Start</Button>
              <Button variant="green" onClick={() => completeAction(pick)}><Check size={16} />Already done</Button>
              <Button variant="secondary" onClick={() => setSkip((s) => [...s, pick.id])}><Shuffle size={16} />Something else</Button>
              <Button variant="ghost" onClick={() => ui().set({ editActionId: pick.id })}>Details</Button>
            </div>
          </Card>
          {ranked.length > 1 && (
            <Card className="divide-y divide-line overflow-hidden">
              <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Other good options</div>
              {ranked.slice(1, 8).map((a) => (
                <button key={a.id} onClick={() => setFocusId(a.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-surface-2/60">
                  <Play size={14} className="text-muted" /><span className="flex-1">{a.title}</span><DateBadge a={a} />{a.minutes && <span className="text-xs text-muted">{a.minutes}m</span>}
                </button>
              ))}
            </Card>
          )}
          {skip.length > 0 && <button className="mt-3 text-[13px] text-muted hover:text-fg" onClick={() => setSkip([])}>Reset skipped ({skip.length})</button>}
        </>
      )}
      <p className="mt-6 px-1 text-xs text-muted">Actions without a time estimate count as 15 minutes; without an energy level, as medium.</p>
    </>
  )
}
