import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Sprout } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { go, useRoute } from '../lib/router'
import { fmtDate, today } from '../lib/dates'
import { isOpen, projectsWithoutNext } from '../lib/selectors'
import { card, cardOfDay } from '../lib/cards'
import { Principle } from '../components/Coaching'
import { Button, Card, CheckCircle, Hand, PageHeader, Section, cx } from '../components/ui'
import { MAX_SCORE, MOVES, PILLARS, SELF_CHECK, band, hits, newlyDone, vagueAction, type Pillar } from './model'

const TONE: Record<Pillar, 'green' | 'act' | 'ink'> = { Capture: 'green', Clarify: 'green', Organize: 'act', Reflect: 'ink', Engage: 'act' }
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const Back = () => <a href="#/habits"><Button variant="ghost"><ArrowLeft size={16} />Pillars</Button></a>

/** `#habits` → pillars, `#habits-check` → self-check, `#habits-daily` → daily review. */
export function Habits() {
  const [, sub] = useRoute()
  return sub === 'check' ? <SelfCheck /> : sub === 'daily' ? <DailyReview /> : <Pillars />
}

/** One dot per period, oldest first; filled where the habit happened. */
function Dots({ on, label }: { on: boolean[]; label: string }) {
  const n = on.filter(Boolean).length
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="flex gap-1" aria-hidden>{on.map((x, i) => <span key={i} className={cx('size-2.5 rounded-full', x ? 'bg-green' : 'bg-surface-2 ring-1 ring-line')} />)}</span>
      <span className="tabular-nums">{n} of the last {on.length} {label}</span>
    </span>
  )
}

function Pillars() {
  const data = useStore()
  const h = data.habits
  // Date moves the app can see are done; once dated they stay ticked even if the lists change.
  useEffect(() => {
    const n = newlyDone(store())
    if (n.length) store().setHabits({ moves: { ...store().habits.moves, ...Object.fromEntries(n.map((k) => [k, today()])) } })
  }, [data])

  const toggle = (n: number) => {
    const moves = { ...h.moves }
    if (moves[n]) delete moves[n]
    else moves[n] = today()
    store().setHabits({ moves })
  }
  const vague = data.actions.filter((a) => isOpen(a) && vagueAction(a.title)).length
  const stuck = projectsWithoutNext(data).length
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
  const signal: Record<Pillar, ReactNode> = {
    Capture: data.inbox.length ? `${plural(data.inbox.length, 'item')} captured and waiting in In` : 'In is empty',
    Clarify: vague ? <a href="#/next" className="text-red hover:underline">{plural(vague, 'next action')} could be more concrete</a> : 'Next actions read as concrete steps',
    Organize: stuck ? <a href="#/projects" className="text-red hover:underline">{plural(stuck, 'project')} without a next action</a> : 'Every active project has a next action',
    Reflect: <Dots on={hits(h.weekly, 8, 7)} label="weeks reviewed" />,
    Engage: <Dots on={hits(h.daily, 14, 1)} label="days reviewed" />,
  }
  const doneN = MOVES.filter((m) => h.moves[m.n]).length
  const last = h.checks.at(-1)
  const first = h.checks[0]
  const delta = last && first && last !== first ? sum(last.scores) - sum(first.scores) : null

  return (
    <>
      <PageHeader
        kicker="habits"
        title="GTD Habits"
        icon={<Sprout size={26} />}
        subtitle={<>Five pillars, ten moves to set up the habit. Go in order, a couple a week. Moves Clearhead can see tick themselves. <b className="text-fg tabular-nums">{doneN} of 10 done.</b></>}
        actions={<a href="#/habits-daily"><Button variant="primary">Daily review<ArrowRight size={16} /></Button></a>}
      />
      <Card className="mb-6 flex flex-wrap items-center gap-4 p-4">
        <div className="min-w-56 flex-1">
          <Hand>Self-check</Hand>
          {last ? (
            <p className="mt-0.5 text-sm">
              <b className="text-2xl tabular-nums">{sum(last.scores)}</b><span className="text-muted">/{MAX_SCORE} on {fmtDate(last.at)}</span> · {band(sum(last.scores))}
              {delta !== null && <span className={cx('ml-1 font-semibold tabular-nums', delta >= 0 ? 'text-green' : 'text-red')}>{delta >= 0 ? '+' : ''}{delta} since {fmtDate(first.at)}</span>}
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-muted">Fifteen statements, two minutes. Take it before the moves, retake it after, and compare.</p>
          )}
        </div>
        <a href="#/habits-check"><Button variant={last ? 'secondary' : 'primary'}>{last ? 'Retake' : 'Take the self-check'}<ArrowRight size={16} /></Button></a>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PILLARS.map((p) => (
          <Card key={p} className="flex flex-col p-4">
            <Hand tone={TONE[p]} className="text-2xl">{p}</Hand>
            <div className="mt-1 text-[13px] text-muted">{signal[p]}</div>
            <ol className="mt-3 space-y-3">
              {MOVES.filter((m) => m.pillar === p).map((m) => {
                const at = h.moves[m.n]
                const seen = !!m.done?.(data)
                return (
                  <li key={m.n} className="flex gap-3">
                    <CheckCircle checked={!!at} label={`Move ${m.n}: ${m.title}`} onChange={() => !seen && toggle(m.n)} />
                    <div className="min-w-0 flex-1">
                      <div className={cx('text-sm font-semibold', at && 'text-muted')}><span className="mr-1.5 tabular-nums text-red">{m.n}</span>{m.title}</div>
                      <p className="text-[13px] text-muted">{m.how}</p>
                      <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs">
                        {at ? <span className="text-green">Done {fmtDate(at)}</span> : m.done && <span className="text-muted">Ticks itself when done</span>}
                        {m.href && <a className="font-medium text-ink hover:underline" href={m.href}>Open</a>}
                        <details className="open:basis-full">
                          <summary className="cursor-pointer font-medium text-ink">Why</summary>
                          <p className="mt-0.5 text-[13px] text-muted">{card(m.why)?.text}</p>
                        </details>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </Card>
        ))}
      </div>
    </>
  )
}

function SelfCheck() {
  const checks = useStore((s) => s.habits.checks)
  const [scores, setScores] = useState<number[]>(() => SELF_CHECK.map(() => 0))
  const total = sum(scores)
  const complete = scores.every(Boolean)
  const weak = [...new Set(SELF_CHECK.filter((_, i) => scores[i] && scores[i] <= 2).map((q) => q.move))].sort((a, b) => a - b)
  const save = () => {
    const t = today()
    store().setHabits({ checks: [...checks.filter((c) => c.at !== t), { at: t, scores }] })
    store().toast(`Self-check saved: ${total}/${MAX_SCORE}`)
    go('/habits')
  }
  return (
    <>
      <PageHeader kicker="habits" title="Self-check" subtitle="Think of work and home together. 1 = not true at all, 5 = always true." actions={<Back />} />
      <Card className="divide-y divide-line">
        {SELF_CHECK.map((q, i) => (
          <div key={i} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
            <span className="w-5 text-xs font-semibold tabular-nums text-muted">{i + 1}</span>
            <span className="min-w-48 flex-1 text-sm">{q.text}</span>
            <div role="radiogroup" aria-label={q.text} className="flex gap-1">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={scores[i] === v}
                  onClick={() => setScores((s) => s.map((x, j) => (j === i ? v : x)))}
                  className={cx('size-9 rounded-lg text-sm font-semibold tabular-nums transition active:scale-95', scores[i] === v ? 'bg-ink text-on-ink' : 'bg-surface-2 text-muted hover:text-fg')}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ))}
      </Card>
      <Card className="sticky bottom-[92px] lg:bottom-4 mt-4 flex flex-wrap items-center gap-3 p-4">
        <p className="min-w-48 flex-1 text-sm">
          <b className="text-2xl tabular-nums">{total}</b><span className="text-muted">/{MAX_SCORE}</span>
          {complete ? <> · {band(total)}</> : <span className="text-muted"> · {scores.filter(Boolean).length} of {SELF_CHECK.length} answered</span>}
        </p>
        <Button variant="primary" disabled={!complete} onClick={save}>Save</Button>
      </Card>
      {weak.length > 0 && (
        <Section title="Start with" className="mt-6">
          <Card className="divide-y divide-line">
            {weak.map((n) => {
              const m = MOVES.find((x) => x.n === n)!
              return <a key={n} href="#/habits" className="block px-4 py-3 text-sm hover:bg-surface-2"><span className="mr-1.5 font-semibold tabular-nums text-red">Move {n}</span>{m.title} <span className="text-muted">· {m.pillar}</span></a>
            })}
          </Card>
        </Section>
      )}
      {checks.length > 0 && (
        <Section title="Past results" className="mt-6">
          <Card className="divide-y divide-line">
            {[...checks].reverse().map((c) => (
              <div key={c.at} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className="w-24 text-muted">{fmtDate(c.at)}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full bg-green" style={{ width: `${(sum(c.scores) / MAX_SCORE) * 100}%` }} /></span>
                <b className="w-14 text-right tabular-nums">{sum(c.scores)}/{MAX_SCORE}</b>
              </div>
            ))}
          </Card>
        </Section>
      )}
    </>
  )
}

const DAILY = [
  { title: 'Calendar first', how: 'What has to happen today, and when?', href: '#/calendar' },
  { title: 'Emergency scan', how: 'Skim the in-basket and email for anything that can’t wait. Leave the rest for clarifying time.', href: '#/in' },
  { title: 'Check your lists', how: 'Next actions, waiting for, and anything due or starting today.', href: '#/next' },
  { title: 'Make time to clarify', how: 'Block time today to process what has come in.', href: '#/process' },
  { title: 'Choose what to do', how: 'Where you are, the time and energy you have, then priority.', href: '#/engage' },
]

function DailyReview() {
  const daily = useStore((s) => s.habits.daily)
  const t = today()
  const doneToday = daily.includes(t)
  const [ticked, setTicked] = useState<boolean[]>(() => DAILY.map(() => doneToday))
  return (
    <>
      <PageHeader kicker="habits · engage" title="Daily review" subtitle="Five minutes, in the morning or the night before." actions={<Back />} />
      <p className="mb-4 text-[13px] text-muted"><Dots on={hits(daily, 14, 1)} label="days reviewed" /></p>
      <div className="mb-4"><Principle c={cardOfDay(t)} label="Thought for today" /></div>
      <Card className="divide-y divide-line">
        {DAILY.map((s, i) => (
          <div key={s.title} className="flex items-center gap-3 px-4 py-3">
            <CheckCircle checked={ticked[i]} label={s.title} onChange={() => setTicked((x) => x.map((v, j) => (j === i ? !v : v)))} />
            <div className="min-w-0 flex-1">
              <div className={cx('text-sm font-semibold', ticked[i] && 'text-muted line-through')}><span className="mr-1.5 tabular-nums text-red">{i + 1}</span>{s.title}</div>
              <p className="text-[13px] text-muted">{s.how}</p>
            </div>
            <a href={s.href}><Button size="sm" variant="ghost">Open<ArrowRight size={14} /></Button></a>
          </div>
        ))}
      </Card>
      <Button className="mt-4" variant="green" disabled={doneToday} onClick={() => { store().setHabits({ daily: [...daily, t] }); setTicked(DAILY.map(() => true)); store().toast('Daily review done') }}>
        {doneToday ? 'Done for today' : 'Mark today’s review done'}
      </Button>
    </>
  )
}
