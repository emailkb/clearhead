import { useState } from 'react'
import { Check, Mountain, Plus, Trash2 } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { available, dayView, projectHasNext } from '../lib/selectors'
import { fmtDate, relDate, today } from '../lib/dates'
import { AreaSelect } from '../components/ActionForm'
import { HorizonsFan } from '../components/Diagrams'

/** Our own paraphrase of the review cadence each horizon serves. */
const WHEN: [string, string][] = [
  ['Calendar', 'to see what must happen today'],
  ['Next actions', 'when you have a gap and want options'],
  ['Projects', 'weekly, to keep short-term commitments moving'],
  ['Areas', 'when life feels out of balance'],
  ['Goals', 'to check you are on track for the year'],
  ['Vision', 'when you need direction or inspiration'],
  ['Purpose', 'before big decisions'],
]
import { Card, CheckCircle, Chip, Hand, IconButton, InlineEdit, Input, PageHeader, cx } from '../components/ui'

function Level({ id, n, title, prompt, children, tone = 'ink' }: { id: string; n: string; title: string; prompt: string; children: React.ReactNode; tone?: 'ink' | 'green' | 'amber' | 'red' }) {
return (
  <section id={id} className="relative grid scroll-mt-24 gap-3 pl-14 sm:pl-20">
    <div className="absolute left-0 top-0 flex w-12 flex-col items-center sm:w-16">
      <span className={cx('grid size-10 place-items-center rounded-2xl text-sm font-bold sm:size-12 sm:text-base', { ink: 'bg-ink-soft text-ink', green: 'bg-green-soft text-green', amber: 'bg-amber-soft text-amber', red: 'bg-red-soft text-red' }[tone])}>{n}</span>
    </div>
    <div>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <Hand className="text-lg">{prompt}</Hand>
    </div>
    {children}
  </section>
)
}

/**
 * Horizons of Focus — the "altitude" map from GTD: purpose & principles (H5) → vision (H4) →
 * goals (H3) → areas of focus (H2) → projects (H1) → actions & calendar (ground / "runway").
 * Read top-down: each level should explain the one below it.
 */
export function Horizons() {
  const data = useStore()
  const s = store()
  const h = data.horizons
  const [goal, setGoal] = useState('')
  const [goalArea, setGoalArea] = useState<string | undefined>()
  const [goalDate, setGoalDate] = useState('')
  const t = today()
  const goals = [...data.goals].sort((a, b) => Number(!!a.doneAt) - Number(!!b.doneAt) || (a.targetDate ?? '9999').localeCompare(b.targetDate ?? '9999'))
  const active = data.projects.filter((p) => p.status === 'active')
  const orphanProjects = active.filter((p) => !p.goalId)
  const v = dayView(data, t)

  return (
    <>
      <PageHeader kicker="altitude" title="Horizons of Focus" icon={<Mountain size={26} />}
        subtitle="Six levels of commitment, from why you do anything down to what’s on today. Read top-down: each level should explain the one beneath it. Revisit the higher ones every few months; the lower ones weekly." />

      <div className="mb-8 grid items-center gap-4 md:grid-cols-[minmax(0,420px)_1fr]">
        <Card className="flex justify-center p-4"><HorizonsFan onPick={(id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} /></Card>
        <Card className="p-4">
          <Hand className="text-xl">When to look at what</Hand>
          <dl className="mt-2 grid gap-x-3 gap-y-1.5 text-[13px] sm:grid-cols-[auto_1fr]">
            {WHEN.map(([k, v]) => (<div key={k} className="contents"><dt className="font-display font-semibold uppercase tracking-[.06em] text-fg">{k}</dt><dd className="text-muted">{v}</dd></div>))}
          </dl>
        </Card>
      </div>

      <div className="relative space-y-8">
        <span aria-hidden className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-ink/40 via-green/40 to-red/40 sm:left-8" />

        <Level id="h-5" n="H5" title="Purpose & principles" prompt="why do you do what you do? what standards do you hold?">
          <div className="grid gap-3 md:grid-cols-2">
            <Card className="p-4"><div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Purpose</div><InlineEdit multiline value={h.purpose ?? ''} placeholder="The ultimate “why” — for your work and your life." onSave={(purpose) => s.setHorizons({ purpose })} className="mt-1 text-sm" /></Card>
            <Card className="p-4"><div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Principles</div><InlineEdit multiline value={h.principles ?? ''} placeholder="Values and standards you won’t compromise on." onSave={(principles) => s.setHorizons({ principles })} className="mt-1 text-sm" /></Card>
          </div>
        </Level>

        <Level id="h-4" n="H4" title="Vision" prompt="what does wild success look like, a few years out?">
          <Card className="p-4"><InlineEdit multiline value={h.vision ?? ''} placeholder="Describe it as if it’s already true: where you are, what you’re doing, what has changed." onSave={(vision) => s.setHorizons({ vision })} className="text-sm" /></Card>
        </Level>

        <Level id="h-3" n="H3" title="Goals & objectives" prompt="what do you want to be true in the next year or two?" tone="green">
          <Card className="divide-y divide-line overflow-hidden">
            {goals.map((g) => {
              const area = data.areas.find((a) => a.id === g.areaId)
              const projects = active.filter((p) => p.goalId === g.id)
              return (
                <div key={g.id} className="group flex items-start gap-3 px-3.5 py-3">
                  <CheckCircle checked={!!g.doneAt} label={`Goal achieved: ${g.title}`} onChange={() => s.patch('goals', g.id, { doneAt: g.doneAt ? undefined : new Date().toISOString() })} />
                  <div className="min-w-0 flex-1">
                    <InlineEdit value={g.title} onSave={(title) => s.patch('goals', g.id, { title })} className={cx('text-[15px] sm:text-sm font-medium', g.doneAt && 'line-through text-muted')} />
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {area && <Chip><span className="size-1.5 rounded-full" style={{ background: area.color }} />{area.title}</Chip>}
                      {g.targetDate && <Chip tone={g.targetDate < t && !g.doneAt ? 'red' : 'ink'}>by {fmtDate(g.targetDate)}</Chip>}
                      <Chip tone={projects.length ? 'green' : 'amber'}>{projects.length} active project{projects.length === 1 ? '' : 's'}</Chip>
                      {projects.slice(0, 3).map((p) => <a key={p.id} href={`#/projects/${p.id}`}><Chip tone="ink">{p.title}</Chip></a>)}
                    </div>
                  </div>
                  <IconButton label="Delete goal" onClick={() => s.remove('goals', g.id, g.title)} className="sm:opacity-0 group-hover:opacity-100"><Trash2 size={15} /></IconButton>
                </div>
              )
            })}
            <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
              <Plus size={16} className="text-muted" />
              <input value={goal} onChange={(e) => setGoal(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && goal.trim()) { s.newGoal(goal.trim(), { areaId: goalArea, targetDate: goalDate || undefined }); setGoal(''); setGoalDate('') } }} placeholder="Add a goal — “Run a half marathon”, “Ship v2”…" aria-label="New goal" className="h-9 min-w-40 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70" />
              <div className="w-40"><AreaSelect value={goalArea} onChange={setGoalArea} /></div>
              <Input type="date" value={goalDate} onChange={(e) => setGoalDate(e.target.value)} className="w-36 h-9" aria-label="Target date" />
            </div>
          </Card>
          {goals.some((g) => !g.doneAt && !active.some((p) => p.goalId === g.id)) && <p className="px-1 text-[13px] text-amber">A goal with no active project isn’t moving. Start one, or move the goal to Someday.</p>}
        </Level>

        <Level id="h-2" n="H2" title="Areas of focus & accountability" prompt="which roles and responsibilities do you maintain?" tone="green">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {data.areas.map((a) => {
              const n = active.filter((p) => p.areaId === a.id).length
              return (
                <a key={a.id} href={`#/areas/${a.id}`} className="card flex items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-3 shadow-card transition hover:border-muted">
                  <span className="size-2.5 rounded-full" style={{ background: a.color }} />
                  <span className="flex-1 truncate text-sm font-medium">{a.title}</span>
                  <span className={cx('text-xs', n ? 'text-muted' : 'text-amber')}>{n} project{n === 1 ? '' : 's'}</span>
                </a>
              )
            })}
            <a href="#/areas" className="flex items-center justify-center rounded-2xl border border-dashed border-line px-3.5 py-3 text-sm text-muted hover:text-fg">Manage areas</a>
          </div>
        </Level>

        <Level id="h-1" n="H1" title="Projects" prompt="outcomes you’ve committed to finish" tone="amber">
          <Card className="p-4 text-sm">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <span><b className="text-lg tabular-nums">{active.length}</b> active</span>
              <span><b className="text-lg tabular-nums text-red">{active.filter((p) => !projectHasNext(data, p.id)).length}</b> without a next action</span>
              <span><b className="text-lg tabular-nums">{active.length - orphanProjects.length}</b> serving a goal</span>
            </div>
            {orphanProjects.length > 0 && (
              <p className="mt-2 text-[13px] text-muted">Not tied to a goal (fine for maintenance work): {orphanProjects.slice(0, 6).map((p, i) => <span key={p.id}>{i ? ', ' : ''}<a className="text-ink" href={`#/projects/${p.id}`}>{p.title}</a></span>)}{orphanProjects.length > 6 ? '…' : ''}</p>
            )}
          </Card>
        </Level>

        <Level id="h-ground" n="G" title="Ground — calendar & actions" prompt="the runway: what you can do today" tone="red">
          <Card className="flex flex-wrap gap-x-6 gap-y-2 p-4 text-sm">
            <a href="#/" className="hover:text-ink"><b className="text-lg tabular-nums">{v.timeSpecific.length + v.daySpecific.length + v.meetings.length}</b> on today’s calendar</a>
            <a href="#/next" className="hover:text-ink"><b className="text-lg tabular-nums">{available(data).length}</b> next actions available</a>
            <a href="#/waiting" className="hover:text-ink"><b className="text-lg tabular-nums">{data.waiting.filter((w) => !w.receivedAt).length}</b> waiting for</a>
            <a href="#/in" className="hover:text-ink"><b className="text-lg tabular-nums">{data.inbox.length}</b> in the in-basket</a>
          </Card>
        </Level>
      </div>

      <div className="mt-8 flex items-center gap-2 px-1 text-[13px] text-muted">
        <Check size={14} className="text-green" />
        {h.reviewedAt ? <>Higher horizons last reviewed {relDate(h.reviewedAt.slice(0, 10))}.</> : <>Not reviewed yet.</>}
        <button className="font-medium text-ink" onClick={() => { s.setHorizons({ reviewedAt: new Date().toISOString() }); s.toast('Horizons marked reviewed') }}>Mark reviewed today</button>
      </div>
    </>
  )
}
