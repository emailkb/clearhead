import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useStore } from '../lib/store'
import { find, type HitKind } from '../lib/selectors'
import { relDate } from '../lib/dates'
import { ui } from '../lib/ui'
import { Card, Chip, Empty, Field, Input, PageHeader, Select } from '../components/ui'

const KIND_LABEL: Record<HitKind, string> = { inbox: 'In', action: 'Action', project: 'Project', waiting: 'Waiting', someday: 'Someday', person: 'Person', meeting: 'Meeting', list: 'Reference', area: 'Area', tickler: 'Tickler', comm: 'Comm', note: 'Day note' }

/** Sketch: FIND — by person · by keyword · by date · by project · by area · by date range. */
export function Find() {
  const data = useStore()
  const initialQ = ui().findQuery || new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('q') || ''
  const [q, setQ] = useState(initialQ)
  const [personId, setPersonId] = useState('')
  const [projectId, setProjectId] = useState('')
  const [areaId, setAreaId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [includeDone, setIncludeDone] = useState(true)
  const hits = useMemo(() => find(data, { q, personId: personId || undefined, projectId: projectId || undefined, areaId: areaId || undefined, from: from || undefined, to: to || undefined, includeDone }), [data, q, personId, projectId, areaId, from, to, includeDone])
  const anyFilter = q || personId || projectId || areaId || from || to
  return (
    <>
      <PageHeader kicker="global search" title="Find" icon={<Search size={26} />} subtitle="Search everything — by keyword, person, project, area or date range." />
      <Card className="mb-5 p-4 space-y-3">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keyword…" className="h-12 pl-10 text-base" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Field label="Person"><Select value={personId} onChange={(e) => setPersonId(e.target.value)}><option value="">Anyone</option>{data.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
          <Field label="Project"><Select value={projectId} onChange={(e) => setProjectId(e.target.value)}><option value="">Any</option>{data.projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field>
          <Field label="Area"><Select value={areaId} onChange={(e) => setAreaId(e.target.value)}><option value="">Any</option>{data.areas.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</Select></Field>
          <Field label="From"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="To"><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={includeDone} onChange={(e) => setIncludeDone(e.target.checked)} className="size-4 accent-[var(--ink)]" />Include completed</label>
      </Card>
      {!anyFilter ? <Empty note="what are you looking for?" title="Type a keyword or pick a filter." /> : hits.length === 0 ? <Empty title="No matches." /> : (
        <Card className="divide-y divide-line overflow-hidden">
          <div className="px-4 py-2 text-xs text-muted">{hits.length} result{hits.length === 1 ? '' : 's'}</div>
          {hits.slice(0, 200).map((h) => (
            <a key={h.kind + h.id} href={h.href} onClick={(e) => { if (h.kind === 'action') { e.preventDefault(); ui().set({ editActionId: h.id }) } }} className="flex items-start gap-3 px-4 py-2.5 hover:bg-surface-2/60">
              <Chip tone={h.kind === 'project' ? 'ink' : h.kind === 'waiting' ? 'amber' : h.kind === 'inbox' ? 'red' : 'muted'}>{KIND_LABEL[h.kind]}</Chip>
              <span className="min-w-0 flex-1">
                <span className={h.done ? 'block truncate text-sm line-through text-muted' : 'block truncate text-sm'}>{h.title}</span>
                {h.sub && <span className="block truncate text-xs text-muted">{h.sub}</span>}
              </span>
              {h.date && <span className="shrink-0 text-xs text-muted">{relDate(h.date)}</span>}
            </a>
          ))}
        </Card>
      )}
    </>
  )
}
