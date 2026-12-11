import { useEffect, useRef, useState } from 'react'
import { Archive, ArrowLeft, Pin, BookOpen, Check, Clock, FolderKanban, Hourglass, ListChecks, Pause, Play, SkipForward, Sparkles, Trash2, Users, Workflow, Zap } from 'lucide-react'
import { pickData, store, uid, useStore } from '../lib/store'
import { go } from '../lib/router'
import type { CommMethod, ID, InItem, SomedayReview } from '../lib/types'
import { ActionForm, AreaSelect, blankDraft, VerbChips, withVerb, type ActionDraft } from '../components/ActionForm'
import { openComm } from '../components/GlobalSheets'
import { ProcessMap, type MapNode } from '../components/Diagrams'
import { buzz, chime } from '../lib/useAlarms'
import { Button, Card, Empty, Field, Hand, Input, PageHeader, Segmented, Select, Textarea, cx } from '../components/ui'

type Step = 'actionable' | 'not' | 'someday' | 'reference' | 'multi' | 'project' | 'next' | 'twomin' | 'doit' | 'who' | 'delegate' | 'defer'

const FLOW: { key: Step | 'item'; label: string; branch?: 'no' | 'yes' }[] = [
  { key: 'item', label: 'What is it?' },
  { key: 'actionable', label: 'Is it actionable?' },
  { key: 'not', label: 'Trash · Someday · Reference', branch: 'no' },
  { key: 'multi', label: 'More than one step?', branch: 'yes' },
  { key: 'project', label: 'Project outcome', branch: 'yes' },
  { key: 'next', label: 'What’s the next action?', branch: 'yes' },
  { key: 'twomin', label: 'Less than 2 minutes?', branch: 'yes' },
  { key: 'doit', label: 'Do it', branch: 'yes' },
  { key: 'who', label: 'Delegate or defer?', branch: 'yes' },
]

/** Where each wizard step sits on the processing map. */
const STEP_NODE: Record<Step, MapNode> = {
  actionable: 'actionable', not: 'no', someday: 'incubate', reference: 'reference', multi: 'yes', project: 'projects',
  next: 'next', twomin: 'doit', doit: 'doit', who: 'delegate', delegate: 'delegate', defer: 'defer',
}

const stepToFlow = (s: Step): string => (s === 'someday' || s === 'reference' ? 'not' : s === 'delegate' || s === 'defer' ? 'who' : s)

function FlowRail({ trail, current }: { trail: string[]; current: Step }) {
  const cur = stepToFlow(current)
  return (
    <ol className="relative space-y-1">
      {FLOW.map((n, i) => {
        const visited = trail.includes(n.key) || n.key === 'item'
        const active = n.key === cur
        return (
          <li key={n.key} className="relative flex items-center gap-3 pl-1">
            {i < FLOW.length - 1 && <span className={cx('absolute left-[13px] top-7 h-[calc(100%-12px)] w-0.5', visited ? 'bg-ink/40' : 'bg-line')} />}
            <span className={cx('relative z-10 grid place-items-center size-[22px] rounded-md rotate-45 border-2 transition', active ? 'border-ink bg-ink' : visited ? 'border-ink/60 bg-ink-soft' : 'border-line bg-surface')}>
              {visited && !active && <Check size={11} className="-rotate-45 text-ink" strokeWidth={3} />}
            </span>
            <span className={cx('py-1.5 text-[13px] transition', active ? 'font-semibold text-fg' : visited ? 'text-fg/80' : 'text-muted')}>
              {n.branch && <Hand tone={n.branch === 'no' ? 'red' : 'green'} className="mr-1.5 text-base">{n.branch}</Hand>}
              {n.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function Choice({ icon: Icon, title, desc, onClick, tone = 'ink', kbd }: { icon: typeof Check; title: string; desc?: string; onClick: () => void; tone?: 'ink' | 'red' | 'green' | 'amber'; kbd?: string }) {
  const c = { ink: 'bg-ink-soft text-ink', red: 'bg-red-soft text-red', green: 'bg-green-soft text-green', amber: 'bg-amber-soft text-amber' }[tone]
  return (
    <button onClick={onClick} className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 text-left transition hover:border-muted hover:shadow-card active:scale-[.99]">
      <span className={cx('grid place-items-center size-10 shrink-0 rounded-xl', c)}><Icon size={19} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        {desc && <span className="block text-[13px] text-muted">{desc}</span>}
      </span>
      {kbd && <span className="hidden sm:inline rounded-md border border-line px-1.5 text-[11px] text-muted">{kbd}</span>}
    </button>
  )
}

function Question({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">{children}</h2>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  )
}

function TwoMinuteTimer({ seconds, onDone, onLonger }: { seconds: number; onDone: () => void; onLonger: () => void }) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(true)
  const ref = useRef<number | null>(null)
  useEffect(() => {
    if (!running) return
    ref.current = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000)
    return () => { if (ref.current) clearInterval(ref.current) }
  }, [running])
  useEffect(() => { if (left === 0) { buzz(200); chime() } }, [left])
  const pct = left / seconds
  const r = 54
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center py-4">
      <div className="relative size-40">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="var(--line)" strokeWidth="8" />
          <circle cx="60" cy="60" r={r} fill="none" stroke={left === 0 ? 'var(--red)' : 'var(--green)'} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="text-4xl font-semibold tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
            <Hand tone={left === 0 ? 'red' : 'green'} className="text-lg">{left === 0 ? 'time’s up!' : 'do it now'}</Hand>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button variant="green" size="lg" onClick={onDone}><Check size={18} />Done</Button>
        <Button variant="secondary" size="lg" onClick={() => setRunning((r) => !r)}>{running ? <Pause size={18} /> : <Play size={18} />}{running ? 'Pause' : 'Resume'}</Button>
        <Button variant="ghost" size="lg" onClick={onLonger}>Taking longer → defer</Button>
      </div>
    </div>
  )
}

export function Process() {
  const inbox = useStore((s) => s.inbox)
  const people = useStore((s) => s.people)
  const lists = useStore((s) => s.lists)
  const twoMin = useStore((s) => s.settings.twoMinuteSeconds)
  const postIt = useStore((s) => s.settings.postIt ?? null)
  const [skipped, setSkipped] = useState<ID[]>([])
  const queue = [...inbox.filter((i) => !skipped.includes(i.id)), ...inbox.filter((i) => skipped.includes(i.id))]
  const item: InItem | undefined = queue[0]

  const [step, setStep] = useState<Step>('actionable')
  const [trail, setTrail] = useState<string[]>([])
  const [history, setHistory] = useState<Step[]>([])
  const [processed, setProcessed] = useState(0)
  // drafts
  const [title, setTitle] = useState('')
  const [proj, setProj] = useState({ title: '', outcome: '', areaId: undefined as ID | undefined, dueDate: '' })
  const [projectId, setProjectId] = useState<ID | undefined>()
  const [action, setAction] = useState<ActionDraft>(blankDraft())
  const [some, setSome] = useState({ areaId: undefined as ID | undefined, inVision: false, review: 'weekly' as SomedayReview, reviewDate: '', everyDays: 30 })
  const [refList, setRefList] = useState<string>('')
  const [refNew, setRefNew] = useState('')
  const [del, setDel] = useState({ personId: '' as ID, name: '', method: 'email' as CommMethod, expectedBy: '', send: true })

  useEffect(() => {
    // reset per item
    setStep('actionable'); setTrail([]); setHistory([])
    setTitle(item?.text ?? '')
    setProj({ title: '', outcome: '', areaId: undefined, dueDate: '' }); setProjectId(undefined)
    setAction(blankDraft()); setRefList(''); setRefNew('')
    setSome({ areaId: undefined, inVision: false, review: 'weekly', reviewDate: '', everyDays: 30 })
    setDel({ personId: '', name: '', method: 'email', expectedBy: '', send: true })
  }, [item?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const to = (s: Step) => { setHistory((h) => [...h, step]); setTrail((t) => [...t, stepToFlow(step)]); setStep(s) }
  const back = () => { const prev = history[history.length - 1]; if (!prev) return; setHistory((h) => h.slice(0, -1)); setTrail((t) => t.slice(0, -1)); setStep(prev) }

  /** `undoable`: for outcomes that only delete the item (trash / eliminate), offer Undo like every other delete. */
  const finish = (msg: string, undoable = false) => {
    if (!item) return
    if (undoable) useStore.setState({ _snapshot: pickData(useStore.getState()) })
    useStore.setState((s) => ({ inbox: s.inbox.filter((i) => i.id !== item.id) }))
    setSkipped((sk) => sk.filter((x) => x !== item.id))
    setProcessed((n) => n + 1)
    store().toast(msg, undoable)
  }

  // Keyboard: Y/N on yes/no steps
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return
      if (step === 'actionable') { if (e.key === 'y') to('multi'); if (e.key === 'n') to('not') }
      else if (step === 'multi') { if (e.key === 'y') to('project'); if (e.key === 'n') { setAction(blankDraft({ title })); to('next') } }
      else if (step === 'twomin') { if (e.key === 'y') to('doit'); if (e.key === 'n') to('who') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!item) {
    return (
      <>
        <PageHeader kicker="clarify" title="Process" icon={<Workflow size={26} />} />
        <Empty note={processed ? `${processed} processed — in-basket zero` : 'in-basket zero'} title="Nothing left to process. Every open loop has a home.">
          <Button variant="primary" onClick={() => go('/next')}><ListChecks size={16} />See Next Actions</Button>
          <Button variant="secondary" onClick={() => go('/in')}>Capture more</Button>
        </Empty>
      </>
    )
  }

  const personName = (id?: ID) => people.find((p) => p.id === id)?.name

  const saveAction = () => {
    const a = store().newAction({ ...action, title: action.title.trim(), projectId: projectId ?? action.projectId })
    finish(`Next action: ${a.title}`)
  }

  const createProject = () => {
    const p = store().newProject({ title: proj.title.trim(), outcome: proj.outcome.trim() || undefined, areaId: proj.areaId, dueDate: proj.dueDate || undefined, notes: item.text !== proj.title ? `From in-basket: ${item.text}` : undefined })
    setProjectId(p.id)
    setAction(blankDraft({ title: '', projectId: p.id, areaId: p.areaId }))
    to('next')
  }

  const delegate = () => {
    const s = store()
    let personId = del.personId || undefined
    if (!personId && del.name.trim()) personId = s.newPerson(del.name.trim()).id
    const t = action.title.trim()
    s.newWaiting({ title: t, personId, projectId: projectId ?? action.projectId, areaId: action.areaId, method: del.method, expectedBy: del.expectedBy || undefined })
    if (del.method === 'agenda' && personId) {
      const p = s.people.find((x) => x.id === personId)
      if (p) s.patch('people', p.id, { agenda: [...p.agenda, { id: uid(), text: t }] })
    }
    if (del.send && (del.method === 'email' || del.method === 'phone' || del.method === 'text')) {
      const p = s.people.find((x) => x.id === personId)
      openComm(del.method, del.method === 'email' ? p?.email : p?.phone, t)
    }
    finish(`Delegated → Waiting For${personId ? ` (${personName(personId) ?? del.name})` : ''}`)
  }

  return (
    <>
      <PageHeader
        kicker="clarify"
        title="Process"
        icon={<Workflow size={26} />}
        subtitle="One item at a time, top item first. Never put anything back into In."
        actions={<span className="rounded-full bg-surface border border-line px-3 py-1 text-[13px] font-medium tabular-nums">{inbox.length} left{processed ? ` · ${processed} done` : ''}</span>}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(300px,360px)_1fr]">
        <aside className="hidden lg:block">
          <Card className="sticky top-6 p-4">
            <ProcessMap active={STEP_NODE[step]} visited={trail.map((t) => STEP_NODE[t as Step]).filter(Boolean)} />
            <details className="mt-3 text-[12px] text-muted"><summary className="cursor-pointer font-display font-semibold uppercase tracking-[.08em]">Step list</summary><div className="mt-2"><FlowRail trail={trail} current={step} /></div></details>
          </Card>
        </aside>

        <div className="min-w-0">
          {/* The item — "What is it?" */}
          <Card className="mb-4 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <span className="rounded-md bg-red-soft px-1.5 py-0.5 text-red">Item {inbox.indexOf(item) + 1}</span>What is it?
              {item.source && item.source !== 'capture' && <span className="normal-case tracking-normal font-normal">from {item.source}</span>}
            </div>
            <textarea value={title} rows={1} onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))} onBlur={() => title.trim() && title !== item.text && store().patch('inbox', item.id, { text: title.trim() })} className="mt-2 w-full resize-none bg-transparent text-xl sm:text-2xl font-semibold leading-snug tracking-tight outline-none [field-sizing:content]" aria-label="Item" />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {history.length > 0 && <Button size="sm" variant="ghost" onClick={back}><ArrowLeft size={14} />Back</Button>}
              <Button size="sm" variant="ghost" onClick={() => setSkipped((s) => [...s, item.id])} disabled={inbox.length < 2}><SkipForward size={14} />Later</Button>
              <Button size="sm" variant="ghost" onClick={() => store().setSettings({ postIt: postIt === 'process' ? null : 'process' })}><Pin size={14} />{postIt === 'process' ? 'Unpin guide' : 'Pin guide'}</Button>
              <span className="ml-auto lg:hidden text-xs text-muted">{FLOW.find((f) => f.key === stepToFlow(step))?.label}</span>
            </div>
          </Card>

          <div key={step} className="anim-rise">
            {step === 'actionable' && (
              <>
                <Question sub="Is there something you’re committed to do about this?">Is it actionable?</Question>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Choice icon={Zap} tone="green" title="Yes — activate" desc="There’s an outcome or action I’m committed to" onClick={() => to('multi')} kbd="Y" />
                  <Choice icon={Archive} tone="red" title="No" desc="Trash it, incubate it, or keep it as reference" onClick={() => to('not')} kbd="N" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Hand tone="green" className="self-center text-lg mr-1">or simply…</Hand>
                  <Button size="sm" variant="soft" onClick={() => to('multi')}>Activate</Button>
                  <Button size="sm" variant="soft" onClick={() => to('someday')}>Incubate</Button>
                  <Button size="sm" variant="soft" onClick={() => finish('Eliminated', true)}>Eliminate</Button>
                </div>
              </>
            )}

            {step === 'not' && (
              <>
                <Question sub="Not actionable now. Where does it belong?">Then what is it?</Question>
                <div className="grid gap-2">
                  <Choice icon={Trash2} tone="red" title="Trash" desc="No longer needed" onClick={() => finish('Trashed', true)} />
                  <Choice icon={Sparkles} tone="amber" title="Someday / maybe" desc="Incubate — I might want to do this later" onClick={() => to('someday')} />
                  <Choice icon={BookOpen} tone="ink" title="Reference / support" desc="Useful information, no action required" onClick={() => to('reference')} />
                </div>
              </>
            )}

            {step === 'someday' && (
              <Card className="p-5 space-y-4">
                <Question sub="Park it without guilt — and decide how you’ll be reminded.">Someday / maybe</Question>
                <Field label="Focus area"><AreaSelect value={some.areaId} onChange={(areaId) => setSome((s) => ({ ...s, areaId }))} /></Field>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={some.inVision} onChange={(e) => setSome((s) => ({ ...s, inVision: e.target.checked }))} className="size-4 accent-[var(--ink)]" />Include in my ideal vision</label>
                <Field label="Remind / review this how?">
                  <Segmented value={some.review} onChange={(review) => setSome((s) => ({ ...s, review }))} options={[{ value: 'weekly', label: 'Someday list (weekly review)' }, { value: 'date', label: 'Future date' }, { value: 'every', label: 'Every…' }]} />
                </Field>
                {some.review === 'date' && <Input type="date" value={some.reviewDate} onChange={(e) => setSome((s) => ({ ...s, reviewDate: e.target.value }))} />}
                {some.review === 'every' && <div className="flex items-center gap-2"><Input type="number" min={1} value={some.everyDays} onChange={(e) => setSome((s) => ({ ...s, everyDays: Number(e.target.value) || 1 }))} className="w-24" /><span className="text-sm text-muted">days (tickler)</span></div>}
                <Button variant="primary" onClick={() => { store().newSomeday({ title: title.trim(), areaId: some.areaId, inVision: some.inVision, review: some.review, reviewDate: some.review === 'date' ? some.reviewDate || undefined : undefined, everyDays: some.review === 'every' ? some.everyDays : undefined }); finish('Incubated on Someday / Maybe') }}>Save to Someday / Maybe</Button>
              </Card>
            )}

            {step === 'reference' && (
              <Card className="p-5 space-y-4">
                <Question sub="Store it where you’ll find it again.">File as reference</Question>
                <Field label="Reference list">
                  <Select value={refList} onChange={(e) => setRefList(e.target.value)}>
                    <option value="">General reference</option>
                    {lists.filter((l) => l.kind === 'reference').map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
                    <option value="__new">+ New list…</option>
                  </Select>
                </Field>
                {refList === '__new' && <Input value={refNew} onChange={(e) => setRefNew(e.target.value)} placeholder="List name" />}
                <Button variant="primary" onClick={() => {
                  const s = store()
                  let listId = refList
                  if (refList === '__new' || !refList) {
                    const name = refList === '__new' ? refNew.trim() || 'Reference' : 'General reference'
                    listId = s.lists.find((l) => l.title === name)?.id ?? s.newList(name, 'reference').id
                  }
                  const l = store().lists.find((x) => x.id === listId)!
                  s.patch('lists', listId, { items: [...l.items, { id: uid(), text: title.trim() }] })
                  finish(`Filed in ${l.title}`)
                }}>File it</Button>
              </Card>
            )}

            {step === 'multi' && (
              <>
                <Question sub="What’s the successful outcome? Will it take more than one action to get there?">Potentially more than a single step?</Question>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Choice icon={FolderKanban} tone="ink" title="Yes — it’s a project" desc="Name the outcome, then the next action" onClick={() => { setProj((p) => ({ ...p, title: p.title || title })); to('project') }} kbd="Y" />
                  <Choice icon={Check} tone="green" title="No — single action" desc="One step finishes it" onClick={() => { setAction(blankDraft({ title })); to('next') }} kbd="N" />
                </div>
              </>
            )}

            {step === 'project' && (
              <Card className="p-5 space-y-4">
                <Question sub="Phrase it as a finished outcome: “Kitchen shelves installed”, not “Shelves”.">Title the project / outcome</Question>
                <Field label="Project outcome"><Input autoFocus value={proj.title} onChange={(e) => setProj((p) => ({ ...p, title: e.target.value }))} /></Field>
                <Field label="Successful outcome scenario (optional)"><Textarea value={proj.outcome} onChange={(e) => setProj((p) => ({ ...p, outcome: e.target.value }))} placeholder="What does ‘done’ look like? How will you know?" className="min-h-20" /></Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Focus area"><AreaSelect value={proj.areaId} onChange={(areaId) => setProj((p) => ({ ...p, areaId }))} /></Field>
                  <Field label="Due (optional)"><Input type="date" value={proj.dueDate} onChange={(e) => setProj((p) => ({ ...p, dueDate: e.target.value }))} /></Field>
                </div>
                <Button variant="primary" disabled={!proj.title.trim()} onClick={createProject}>Create project → next action</Button>
              </Card>
            )}

            {step === 'next' && (
              <Card className="p-5 space-y-3">
                <Question sub={projectId ? 'The project is saved. What’s the very next physical, visible action to move it forward?' : 'Make it concrete: a verb, and what you’d actually do.'}>What’s the next action?</Question>
                <Input autoFocus value={action.title} onChange={(e) => setAction((a) => ({ ...a, title: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && action.title.trim() && to('twomin')} placeholder="e.g. Email Lee asking for the v2 build date" />
                <VerbChips onPick={(v) => setAction((a) => ({ ...a, title: withVerb(a.title, v) }))} />
                <Button variant="primary" disabled={!action.title.trim()} onClick={() => to('twomin')}>Continue</Button>
              </Card>
            )}

            {step === 'twomin' && (
              <>
                <Question sub={<>“{action.title}”</>}>Will it take less than 2 minutes?</Question>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Choice icon={Clock} tone="green" title="Yes — do it now" desc="It takes longer to track than to do" onClick={() => to('doit')} kbd="Y" />
                  <Choice icon={Hourglass} tone="ink" title="No" desc="Delegate it or defer it" onClick={() => to('who')} kbd="N" />
                </div>
              </>
            )}

            {step === 'doit' && (
              <Card className="p-5">
                <Question sub={action.title}>Do it.</Question>
                <TwoMinuteTimer
                  seconds={twoMin}
                  onDone={() => {
                    store().newAction({ ...action, title: action.title.trim(), projectId: projectId ?? action.projectId, doneAt: new Date().toISOString() })
                    if (projectId) {
                      // The project lives on — loop back for its *next* next action.
                      store().toast('Done ✓ — now, what’s the next action on the project?')
                      setAction(blankDraft({ projectId, areaId: action.areaId }))
                      setHistory([]); setTrail(['actionable', 'multi', 'project']); setStep('next')
                    } else finish('Done in under 2 minutes ✓')
                  }}
                  onLonger={() => to('who')}
                />
              </Card>
            )}

            {step === 'who' && (
              <>
                <Question sub="Can it be delegated?">Am I the right person to do this?</Question>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Choice icon={Users} tone="amber" title="Delegate it" desc="Hand it off and track it on Waiting For" onClick={() => to('delegate')} />
                  <Choice icon={ListChecks} tone="ink" title="Defer it — I’ll do it" desc="Next Actions list, or the calendar if it has to happen on a day" onClick={() => to('defer')} />
                </div>
              </>
            )}

            {step === 'delegate' && (
              <Card className="p-5 space-y-4">
                <Question sub={action.title}>Delegate to…</Question>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Person">
                    <Select value={del.personId} onChange={(e) => setDel((d) => ({ ...d, personId: e.target.value }))}>
                      <option value="">— new person —</option>
                      {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </Select>
                  </Field>
                  {!del.personId && <Field label="Name"><Input value={del.name} onChange={(e) => setDel((d) => ({ ...d, name: e.target.value }))} placeholder="Who?" /></Field>}
                  <Field label="How">
                    <Select value={del.method} onChange={(e) => setDel((d) => ({ ...d, method: e.target.value as CommMethod }))}>
                      <option value="email">Email</option><option value="phone">Phone</option><option value="text">Text</option><option value="note">Note / memo</option><option value="agenda">Add to their agenda</option>
                    </Select>
                  </Field>
                  <Field label="Expected by"><Input type="date" value={del.expectedBy} onChange={(e) => setDel((d) => ({ ...d, expectedBy: e.target.value }))} /></Field>
                </div>
                {(del.method === 'email' || del.method === 'phone' || del.method === 'text') && (
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={del.send} onChange={(e) => setDel((d) => ({ ...d, send: e.target.checked }))} className="size-4 accent-[var(--ink)]" />Open my {del.method === 'email' ? 'mail' : del.method === 'phone' ? 'phone' : 'messages'} app now</label>
                )}
                <Button variant="primary" disabled={!del.personId && !del.name.trim()} onClick={delegate}><Hourglass size={16} />Delegate → Waiting For</Button>
              </Card>
            )}

            {step === 'defer' && (
              <Card className="p-5">
                <Question sub={action.title}>Defer it</Question>
                <ActionForm draft={action} set={(p) => setAction((a) => ({ ...a, ...p }))} hideTitle />
                <div className="mt-5"><Button variant="primary" onClick={saveAction}><ListChecks size={16} />Save next action</Button></div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
