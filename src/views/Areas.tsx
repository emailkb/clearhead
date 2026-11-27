import { useState } from 'react'
import { ArrowLeft, BookOpen, Compass, FolderKanban, Plus, Trash2, X } from 'lucide-react'
import { AREA_COLORS, store, uid, useStore } from '../lib/store'
import { go, useRoute } from '../lib/router'
import { isAvailable } from '../lib/selectors'
import type { Area } from '../lib/types'
import { ActionList } from '../components/ActionRow'
import { SomedayRow } from './Someday'
import { Button, Card, CheckCircle, Empty, Hand, IconButton, InlineEdit, PageHeader, Section, cx } from '../components/ui'

export function Areas() {
  const [, id] = useRoute()
  return id ? <AreaDetail id={id} /> : <AreaList />
}

function AreaList() {
  const data = useStore()
  const [title, setTitle] = useState('')
  const add = () => { if (title.trim()) { store().newArea(title.trim()); setTitle('') } }
  return (
    <>
      <PageHeader kicker="horizons" title="Areas of Focus" icon={<Compass size={26} />} subtitle="The roles and responsibilities you maintain. Goals and objectives at the top; projects, actions, and someday ideas underneath." />
      <Card className="mb-5 flex items-center gap-2 px-3 no-print">
        <Plus size={18} className="text-ink" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Add an area — Health, Finances, Team, Home…" className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/70" />
        {title && <Button size="sm" variant="primary" onClick={add}>Add</Button>}
      </Card>
      {data.areas.length === 0 ? <Empty note="your horizons" title="Define the areas of your life and work you want to keep in balance." /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.areas.map((a) => {
            const projects = data.projects.filter((p) => p.areaId === a.id && p.status === 'active').length
            const actions = data.actions.filter((x) => x.areaId === a.id && isAvailable(x)).length
            const someday = data.someday.filter((x) => x.areaId === a.id).length
            return (
              <a key={a.id} href={`#/areas/${a.id}`} className="card group relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
                <span className="absolute inset-x-0 top-0 h-1" style={{ background: a.color }} />
                <div className="font-semibold">{a.title}</div>
                {a.goals && <p className="mt-1 line-clamp-2 text-[13px] text-muted">{a.goals}</p>}
                <div className="mt-4 grid grid-cols-3 text-center">
                  {[['Projects', projects], ['Actions', actions], ['Someday', someday]].map(([l, n]) => (
                    <div key={l as string}><div className="text-xl font-semibold tabular-nums">{n}</div><div className="text-[11px] text-muted">{l}</div></div>
                  ))}
                </div>
              </a>
            )
          })}
        </div>
      )}
    </>
  )
}

function AreaDetail({ id }: { id: string }) {
  const data = useStore()
  const a = data.areas.find((x) => x.id === id)
  const [routine, setRoutine] = useState('')
  if (!a) return <Empty title="Area not found."><Button onClick={() => go('/areas')}>Back</Button></Empty>
  const s = store()
  const set = (p: Partial<Area>) => s.patch('areas', a.id, p)
  const projects = data.projects.filter((p) => p.areaId === a.id && p.status === 'active')
  const actions = data.actions.filter((x) => x.areaId === a.id && isAvailable(x))
  const someday = data.someday.filter((x) => x.areaId === a.id)
  const lists = data.lists.filter((l) => l.areaId === a.id)
  const people = data.people.filter((p) => data.projects.some((pr) => pr.areaId === a.id && pr.resourcePersonIds.includes(p.id)))
  return (
    <>
      <button onClick={() => go('/areas')} className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-fg no-print"><ArrowLeft size={15} />Areas</button>
      <div className="mb-5 flex items-start gap-3 anim-rise">
        <div className="flex-1">
          <Hand className="text-xl">area</Hand>
          <InlineEdit value={a.title} onSave={(title) => set({ title })} className="text-[26px] sm:text-[30px] font-semibold tracking-tight" />
          <div className="mt-2 flex gap-1.5 no-print">
            {AREA_COLORS.map((c) => <button key={c} aria-label={`Colour ${c}`} onClick={() => set({ color: c })} className={cx('size-5 rounded-full transition', a.color === c && 'ring-2 ring-offset-2 ring-offset-bg')} style={{ background: c, ['--tw-ring-color' as string]: c }} />)}
          </div>
        </div>
        <IconButton label="Delete area" onClick={() => { s.remove('areas', a.id, a.title); go('/areas') }}><Trash2 size={17} /></IconButton>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="p-4 h-fit">
          <Hand className="text-xl">Goals & objectives</Hand>
          <InlineEdit multiline value={a.goals ?? ''} placeholder="What would ‘thriving’ look like here in 1–2 years?" onSave={(goals) => set({ goals })} className="mt-1 text-sm" />
          <Hand tone="green" className="mt-5 block text-xl">Routines & reminders</Hand>
          <ul className="mt-1 space-y-1">
            {a.routines.map((r) => (
              <li key={r.id} className="group flex items-center gap-2 text-sm">
                <CheckCircle checked={!!r.done} label={r.text} onChange={() => set({ routines: a.routines.map((x) => (x.id === r.id ? { ...x, done: !x.done } : x)) })} />
                <span className="flex-1">{r.text}</span>
                <button className="opacity-0 group-hover:opacity-100 text-muted hover:text-red" aria-label="Remove" onClick={() => set({ routines: a.routines.filter((x) => x.id !== r.id) })}><X size={13} /></button>
              </li>
            ))}
          </ul>
          <input value={routine} onChange={(e) => setRoutine(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && routine.trim()) { set({ routines: [...a.routines, { id: uid(), text: routine.trim() }] }); setRoutine('') } }} placeholder="+ routine" className="mt-1 h-8 w-full bg-transparent text-sm outline-none placeholder:text-muted/60" />
          {a.routines.some((r) => r.done) && <button className="mt-1 text-xs text-muted hover:text-fg" onClick={() => set({ routines: a.routines.map((r) => ({ ...r, done: false })) })}>Reset checks</button>}
        </Card>

        <div className="grid gap-5 md:grid-cols-2">
          <Section title="Active projects" count={projects.length} className="mb-0">
            <Card className="divide-y divide-line">
              {projects.length ? projects.map((p) => <a key={p.id} href={`#/projects/${p.id}`} className="flex items-center gap-2 px-3.5 py-2.5 text-sm hover:bg-surface-2/60"><FolderKanban size={14} className="text-ink" />{p.title}</a>) : <p className="p-3.5 text-sm text-muted">No active projects.</p>}
            </Card>
          </Section>
          <Section title="Next actions" count={actions.length} className="mb-0">
            <ActionList items={actions} compact showProject={false} empty={<Card className="p-3.5 text-sm text-muted">None.</Card>} />
          </Section>
          <Section title="Someday / maybe — later review" count={someday.length} className="mb-0">
            <Card className="divide-y divide-line">{someday.length ? someday.map((x) => <SomedayRow key={x.id} s={x} />) : <p className="p-3.5 text-sm text-muted">Nothing incubating.</p>}</Card>
          </Section>
          <Section title="Reference" className="mb-0">
            <Card className="divide-y divide-line">
              {lists.map((l) => <a key={l.id} href={`#/reference/${l.id}`} className="flex items-center gap-2 px-3.5 py-2.5 text-sm hover:bg-surface-2/60"><BookOpen size={14} className="text-ink" />{l.title}<span className="ml-auto text-xs text-muted">{l.items.length}</span></a>)}
              {people.map((p) => <a key={p.id} href={`#/people/${p.id}`} className="flex items-center gap-2 px-3.5 py-2.5 text-sm hover:bg-surface-2/60">👤 {p.name}<span className="ml-auto text-xs text-muted">resource person</span></a>)}
              {!lists.length && !people.length && <p className="p-3.5 text-sm text-muted">Tie reference lists to this area from Reference.</p>}
            </Card>
          </Section>
        </div>
      </div>
    </>
  )
}
