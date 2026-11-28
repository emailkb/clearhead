import { useState } from 'react'
import { AlertTriangle, ArrowLeft, Check, CheckCircle2, FolderKanban, Hourglass, Lightbulb, ListChecks, Plus, Printer, Trash2, Users, X } from 'lucide-react'
import { store, uid, useStore } from '../lib/store'
import { go, useRoute } from '../lib/router'
import { projectHasNext, projectsDueReview } from '../lib/selectors'
import { fmtDate, relDate, today } from '../lib/dates'
import type { Project, ProjectStatus } from '../lib/types'
import { ActionList } from '../components/ActionRow'
import { AreaSelect, PeoplePicker } from '../components/ActionForm'
import { Button, Card, CheckCircle, Chip, Empty, Field, Hand, IconButton, InlineEdit, Input, PageHeader, Section, Segmented, Select, Sheet, Textarea, cx } from '../components/ui'
import { QuickAdd } from './NextActions'

export function Projects() {
  const [, id] = useRoute()
  return id && id !== 'stalled' && id !== 'review' ? <ProjectDetail id={id} /> : <ProjectList initial={id === 'stalled' || id === 'review' ? id : 'active'} />
}

function NewProjectSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [outcome, setOutcome] = useState('')
  const [areaId, setAreaId] = useState<string | undefined>()
  const [due, setDue] = useState('')
  const [next, setNext] = useState('')
  const create = () => {
    const p = store().newProject({ title: title.trim(), outcome: outcome.trim() || undefined, areaId, dueDate: due || undefined })
    if (next.trim()) store().newAction({ title: next.trim(), projectId: p.id, areaId })
    setTitle(''); setOutcome(''); setDue(''); setNext('')
    onClose()
    go(`/projects/${p.id}`)
  }
  return (
    <Sheet open={open} onClose={onClose} title="New project" footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!title.trim()} onClick={create}>Create</Button></>}>
      <div className="space-y-4">
        <Field label="Outcome — phrased as done" hint="“Website relaunched”, “Vacation booked”"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Successful outcome scenario"><Textarea value={outcome} onChange={(e) => setOutcome(e.target.value)} className="min-h-20" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Focus area"><AreaSelect value={areaId} onChange={setAreaId} /></Field>
          <Field label="Due"><Input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
        </div>
        <Field label="Next action"><Input value={next} onChange={(e) => setNext(e.target.value)} placeholder="Every active project needs one" /></Field>
      </div>
    </Sheet>
  )
}

function ProjectCard({ p }: { p: Project }) {
  const data = useStore()
  const area = data.areas.find((a) => a.id === p.areaId)
  const next = data.actions.filter((a) => a.projectId === p.id && !a.doneAt)
  const waiting = data.waiting.filter((w) => w.projectId === p.id && !w.receivedAt)
  const doneCount = data.actions.filter((a) => a.projectId === p.id && a.doneAt).length
  const comp = p.components.length ? p.components.filter((c) => c.done).length / p.components.length : null
  const stalled = p.status === 'active' && !next.length
  const late = p.dueDate && p.dueDate < today() && p.status === 'active'
  return (
    <a href={`#/projects/${p.id}`} className="card group relative flex flex-col rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <span className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full" style={{ background: area?.color ?? 'var(--line)' }} />
      <div className="flex items-start gap-2">
        <h3 className={cx('flex-1 text-[15px] font-semibold leading-snug', p.status === 'done' && 'line-through text-muted')}>{p.title}</h3>
        {p.dueDate && <Chip tone={late ? 'red' : 'ink'}>{relDate(p.dueDate)}</Chip>}
      </div>
      {p.outcome && <p className="mt-1 line-clamp-2 text-[13px] text-muted">{p.outcome}</p>}
      <div className="mt-3 flex-1">
        {stalled ? (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-soft px-2 py-1 text-[12.5px] font-medium text-red"><AlertTriangle size={13} />No next action defined</span>
        ) : next[0] ? (
          <div className="flex items-center gap-2 text-[13px]"><ListChecks size={14} className="text-ink shrink-0" /><span className="truncate">{next[0].title}</span>{next.length > 1 && <span className="text-muted">+{next.length - 1}</span>}</div>
        ) : null}
        {waiting.length > 0 && <div className="mt-1 flex items-center gap-2 text-[13px] text-muted"><Hourglass size={14} className="shrink-0" />{waiting.length} waiting for</div>}
      </div>
      <div className="mt-3 flex items-center gap-2">
        {comp !== null && (
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-green transition-all" style={{ width: `${comp * 100}%` }} /></div>
        )}
        <span className="text-[11px] text-muted ml-auto">{doneCount} done{area ? ` · ${area.title}` : ''}</span>
      </div>
    </a>
  )
}

function ProjectList({ initial }: { initial: 'active' | 'stalled' | 'review' }) {
  const data = useStore()
  const [tab, setTab] = useState<'active' | 'stalled' | 'review' | 'someday' | 'done'>(initial)
  const [open, setOpen] = useState(false)
  const dueReview = projectsDueReview(data)
  let list = data.projects.filter((p) =>
    tab === 'review' ? dueReview.some((x) => x.id === p.id) : tab === 'stalled' ? p.status === 'active' && !projectHasNext(data, p.id) : tab === 'done' ? p.status === 'done' || p.status === 'dropped' : p.status === tab,
  )
  // Sketch: "LIST (DUE-DATED FIRST)"
  list = [...list].sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') || a.title.localeCompare(b.title))
  const stalledN = data.projects.filter((p) => p.status === 'active' && !projectHasNext(data, p.id)).length
  return (
    <>
      <PageHeader
        kicker="organize"
        title="Projects"
        icon={<FolderKanban size={26} />}
        subtitle="Any outcome that takes more than one action. Each active project needs at least one next action."
        actions={<><IconButton label="Print" onClick={() => window.print()}><Printer size={18} /></IconButton><Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} />New project</Button></>}
      />
      <Segmented className="mb-5" value={tab} onChange={setTab} options={[
        { value: 'active', label: `Active · ${data.projects.filter((p) => p.status === 'active').length}` },
        { value: 'stalled', label: <span className={stalledN ? 'text-red' : ''}>No next action · {stalledN}</span> },
        { value: 'review', label: <span className={dueReview.length ? 'text-amber' : ''}>Review · {dueReview.length}</span> },
        { value: 'someday', label: 'Someday' },
        { value: 'done', label: 'Completed' },
      ]} />
      {tab === 'review' && dueReview.length > 0 && (
        <p className="mb-4 -mt-2 px-1 text-[13px] text-muted">These projects haven’t been looked at within their review interval. Open each one: is the outcome still right, is there a next action, anything to drop? Then mark it reviewed.</p>
      )}
      {list.length === 0 ? (
        <Empty note={tab === 'stalled' ? 'all moving' : 'no projects'} title={tab === 'stalled' ? 'Every active project has a next action.' : 'Nothing here yet.'}>
          {tab === 'active' && <Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} />New project</Button>}
        </Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      )}
      <NewProjectSheet open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const PLANNING = [
  { key: 'purpose', label: 'Purpose', q: 'Why are you doing this?' },
  { key: 'outcome', label: 'Vision', q: 'What does wild success look like?' },
  { key: 'brainDump', label: 'Brainstorm', q: 'Dump every idea, no judging.' },
  { key: 'components', label: 'Organize', q: 'Components, sequences, priorities.' },
  { key: 'next', label: 'Next actions', q: 'What’s the very next step?' },
] as const

function ProjectDetail({ id }: { id: string }) {
  const data = useStore()
  const p = data.projects.find((x) => x.id === id)
  const [comp, setComp] = useState('')
  const [processing, setProcessing] = useState(false)
  if (!p) return <Empty title="Project not found."><Button onClick={() => go('/projects')}>Back to projects</Button></Empty>

  const s = store()
  const set = (patch: Partial<Project>) => s.patch('projects', p.id, patch)
  const next = data.actions.filter((a) => a.projectId === p.id && !a.doneAt)
  const done = data.actions.filter((a) => a.projectId === p.id && a.doneAt)
  const waiting = data.waiting.filter((w) => w.projectId === p.id)
  const meetings = data.meetings.filter((m) => m.projectId === p.id)
  const dumpLines = (p.brainDump ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
  const filled = { purpose: !!p.purpose, outcome: !!p.outcome, brainDump: !!p.brainDump || p.components.length > 0, components: p.components.length > 0, next: next.length > 0 }

  const consumeLine = (line: string) => set({ brainDump: dumpLines.filter((l) => l !== line).join('\n') })

  return (
    <>
      <button onClick={() => go('/projects')} className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-fg no-print"><ArrowLeft size={15} />Projects</button>
      <div className="mb-5 anim-rise">
        <Hand className="text-xl">project</Hand>
        <InlineEdit value={p.title} onSave={(title) => set({ title })} className="text-[26px] sm:text-[30px] font-semibold tracking-tight" />
        <div className="mt-3 flex flex-wrap items-center gap-2 no-print">
          <Segmented size="sm" value={p.status} onChange={(status: ProjectStatus) => set({ status, completedAt: status === 'done' ? new Date().toISOString() : undefined })} options={[{ value: 'active', label: 'Active' }, { value: 'someday', label: 'Someday' }, { value: 'done', label: 'Done' }, { value: 'dropped', label: 'Dropped' }]} />
          <div className="w-44"><AreaSelect value={p.areaId} onChange={(areaId) => set({ areaId })} /></div>
          <Input type="date" value={p.dueDate ?? ''} onChange={(e) => set({ dueDate: e.target.value || undefined })} className="w-40" aria-label="Due date" />
          <Segmented size="sm" value={p.sequential ? 'seq' : 'par'} onChange={(v) => set({ sequential: v === 'seq' })} options={[{ value: 'par', label: 'Parallel' }, { value: 'seq', label: 'Sequential' }]} />
          <Select value={p.reviewEveryDays ?? 7} onChange={(e) => set({ reviewEveryDays: Number(e.target.value) })} className="w-40 h-8 text-xs" aria-label="Review every">
            {[1, 7, 14, 30, 90].map((n) => <option key={n} value={n}>Review every {n === 1 ? 'day' : n === 7 ? 'week' : `${n} days`}</option>)}
          </Select>
          <Select value={p.goalId ?? ''} onChange={(e) => set({ goalId: e.target.value || undefined })} className="w-48 h-8 text-xs" aria-label="Serves goal">
            <option value="">No goal (Horizon 3)</option>
            {data.goals.filter((g) => !g.doneAt).map((g) => <option key={g.id} value={g.id}>Goal: {g.title}</option>)}
          </Select>
          <Button size="sm" variant="soft" onClick={() => { set({ lastReviewedAt: new Date().toISOString() }); s.toast('Marked reviewed') }}><Check size={14} />Mark reviewed</Button>
          <IconButton label="Print" onClick={() => window.print()}><Printer size={17} /></IconButton>
          <IconButton label="Delete project" onClick={() => { s.remove('projects', p.id, p.title); go('/projects') }}><Trash2 size={17} /></IconButton>
        </div>
      </div>

      {/* Project thought-coaching: natural planning checkpoints */}
      <Card className="mb-6 p-3 no-print">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {PLANNING.map((st, i) => {
            const ok = filled[st.key]
            return (
              <a key={st.key} href={`#/projects/${p.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`pl-${st.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }} className={cx('flex min-w-36 flex-1 items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-surface-2')}>
                <span className={cx('grid place-items-center size-6 shrink-0 rounded-full text-[11px] font-semibold', ok ? 'bg-green text-on-ink' : 'bg-surface-2 text-muted')}>{ok ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
                <span className="min-w-0"><span className="block text-[13px] font-semibold">{st.label}</span><span className="block truncate text-[11.5px] text-muted">{st.q}</span></span>
              </a>
            )
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-5">
          <Card className="p-4" id="pl-purpose">
            <Hand className="text-lg">Purpose / standards</Hand>
            <InlineEdit multiline value={p.purpose ?? ''} placeholder="Why does this matter?" onSave={(purpose) => set({ purpose })} className="mt-1 text-sm" />
          </Card>
          <Card className="p-4" id="pl-outcome">
            <Hand className="text-lg">Successful outcome scenario</Hand>
            <InlineEdit multiline value={p.outcome ?? ''} placeholder="Describe ‘done’ vividly." onSave={(outcome) => set({ outcome })} className="mt-1 text-sm" />
          </Card>
          <Card className="p-4" id="pl-brainDump">
            <div className="flex items-center justify-between">
              <Hand className="text-lg">Brain dump — unprocessed notes</Hand>
              {dumpLines.length > 0 && <Button size="sm" variant="soft" onClick={() => setProcessing((x) => !x)}>{processing ? 'Done processing' : `Process notes (${dumpLines.length})`}</Button>}
            </div>
            {!processing ? (
              <Textarea key={p.brainDump} defaultValue={p.brainDump ?? ''} onBlur={(e) => e.target.value !== (p.brainDump ?? '') && set({ brainDump: e.target.value })} placeholder={'Free-form download — anything about this project.\nOne idea per line.'} className="mt-2 min-h-28 border-dashed bg-transparent" />
            ) : (
              <ul className="mt-2 space-y-2">
                {dumpLines.map((line) => (
                  <li key={line} className="rounded-xl border border-line p-2.5 anim-rise">
                    <div className="text-sm">{line}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Chip tone="ink" onClick={() => { s.newAction({ title: line, projectId: p.id, areaId: p.areaId }); consumeLine(line) }}>→ Next action</Chip>
                      <Chip tone="green" onClick={() => { set({ components: [...p.components, { id: uid(), text: line }], brainDump: dumpLines.filter((l) => l !== line).join('\n') }) }}>→ Component</Chip>
                      <Chip tone="amber" onClick={() => { set({ maybes: [p.maybes, line].filter(Boolean).join('\n'), brainDump: dumpLines.filter((l) => l !== line).join('\n') }) }}>→ Option / maybe</Chip>
                      <Chip onClick={() => { set({ notes: [p.notes, line].filter(Boolean).join('\n'), brainDump: dumpLines.filter((l) => l !== line).join('\n') }) }}>→ Resource / data</Chip>
                      <Chip tone="red" onClick={() => consumeLine(line)}><X size={11} />Discard</Chip>
                    </div>
                  </li>
                ))}
                {!dumpLines.length && <li className="text-sm text-muted">All notes processed.</li>}
              </ul>
            )}
          </Card>
          <Card className="p-4" id="pl-components">
            <Hand className="text-lg">Components / sequences / priorities</Hand>
            <ul className="mt-2 space-y-1">
              {p.components.map((c, i) => (
                <li key={c.id} className="group flex items-center gap-2.5 rounded-lg px-1 py-1 hover:bg-surface-2/60">
                  <CheckCircle checked={!!c.done} label={c.text} onChange={() => set({ components: p.components.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)) })} />
                  <span className="w-4 text-[11px] text-muted tabular-nums">{i + 1}</span>
                  <span className={cx('flex-1 text-sm', c.done && 'line-through text-muted')}>{c.text}</span>
                  <button className="opacity-0 group-hover:opacity-100 text-muted hover:text-red" aria-label="Remove" onClick={() => set({ components: p.components.filter((x) => x.id !== c.id) })}><X size={14} /></button>
                </li>
              ))}
            </ul>
            <input value={comp} onChange={(e) => setComp(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && comp.trim()) { set({ components: [...p.components, { id: uid(), text: comp.trim() }] }); setComp('') } }} placeholder="+ Add component" className="mt-2 h-9 w-full rounded-lg bg-transparent px-1 text-sm outline-none placeholder:text-muted/70 no-print" />
          </Card>
          <Card className="p-4">
            <Hand tone="green" className="text-lg flex items-center gap-1.5"><Lightbulb size={16} />Maybe’s / options</Hand>
            <InlineEdit multiline value={p.maybes ?? ''} placeholder="Ideas you might use…" onSave={(maybes) => set({ maybes })} className="mt-1 text-sm" />
          </Card>
        </div>

        <div className="space-y-5">
          <Section title="Current next actions" count={next.length} tone={next.length ? 'ink' : 'red'} className="mb-0" >
            <div id="pl-next" />
            {!next.length && p.status === 'active' && <div className="mb-2 flex items-center gap-2 rounded-xl bg-red-soft px-3 py-2 text-[13px] text-red"><AlertTriangle size={14} />This project has no next action. What’s the very next step?</div>}
            <QuickAdd defaults={{ projectId: p.id, areaId: p.areaId }} placeholder="Add next action for this project…" />
            {p.sequential && next.length > 1 && <p className="mb-2 px-1 text-[12px] text-muted">Sequential: only the first action (oldest) shows on Next Actions. The rest wait their turn.</p>}
            <ActionList items={p.sequential ? [...next].sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : next} showProject={false} />
          </Section>
          <Section title="Current waiting for’s" count={waiting.filter((w) => !w.receivedAt).length} className="mb-0" right={<Button size="sm" variant="ghost" onClick={() => store().newWaiting({ title: 'New item', projectId: p.id }) && go('/waiting')}><Plus size={14} />Add</Button>}>
            {waiting.length ? (
              <Card className="divide-y divide-line">
                {waiting.map((w) => (
                  <div key={w.id} className="flex items-center gap-3 px-3.5 py-2.5 text-sm">
                    <Hourglass size={15} className={w.receivedAt ? 'text-green' : 'text-amber'} />
                    <span className={cx('flex-1', w.receivedAt && 'line-through text-muted')}>{w.title}</span>
                    <span className="text-xs text-muted">{data.people.find((x) => x.id === w.personId)?.name}{w.expectedBy && ` · ${relDate(w.expectedBy)}`}</span>
                  </div>
                ))}
              </Card>
            ) : <p className="px-1 text-sm text-muted">Nothing delegated.</p>}
          </Section>
          <Card className="p-4">
            <Hand className="text-lg flex items-center gap-1.5"><Users size={16} />Resource people</Hand>
            <div className="mt-2"><PeoplePicker value={p.resourcePersonIds} onChange={(resourcePersonIds) => set({ resourcePersonIds })} /></div>
          </Card>
          <Card className="p-4">
            <Hand className="text-lg">Data / notes / other resources</Hand>
            <InlineEdit multiline value={p.notes ?? ''} placeholder="Links, numbers, specs, customers & recipients…" onSave={(notes) => set({ notes })} className="mt-1 text-sm" />
          </Card>
          {meetings.length > 0 && (
            <Section title="Meetings" count={meetings.length} className="mb-0">
              <Card className="divide-y divide-line">
                {meetings.map((m) => <a key={m.id} href={`#/meetings/${m.id}`} className="flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-surface-2/60"><span>{m.title}</span><span className="text-xs text-muted">{m.date ? fmtDate(m.date) : ''} · {m.status}</span></a>)}
              </Card>
            </Section>
          )}
          <Section title="Actions done" count={done.length} className="mb-0">
            <ActionList items={done} showProject={false} compact empty={<p className="px-1 text-sm text-muted">None yet.</p>} />
          </Section>
          {p.status === 'active' && (
            <Button variant="green" className="w-full no-print" onClick={() => { set({ status: 'done', completedAt: new Date().toISOString() }); s.toast(`Project complete: ${p.title}`) }}><CheckCircle2 size={16} />Mark project complete</Button>
          )}
        </div>
      </div>
    </>
  )
}
