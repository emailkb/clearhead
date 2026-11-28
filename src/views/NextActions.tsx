import { useCallback, useState } from 'react'
import { LayoutList, ListChecks, Plus, Printer, SlidersHorizontal, Table2 } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { available, sortActions } from '../lib/selectors'
import type { Action, ID, SortKey } from '../lib/types'
import { ActionList } from '../components/ActionRow'
import { Button, Card, Chip, Empty, Field, IconButton, PageHeader, Section, Segmented, Select, cx } from '../components/ui'
import { ActionTable } from '../components/ActionTable'
import { parseQuickAdd } from '../lib/nlp'
import { today } from '../lib/dates'
import type { TableRow } from '../lib/extras'

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'context', label: 'Context' },
  { value: 'due', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'project', label: 'Project' },
  { value: 'age', label: 'Age' },
  { value: 'time', label: 'Time needed' },
  { value: 'energy', label: 'Energy' },
]

/** Quick add with natural-language parsing (see src/lib/nlp.ts for the syntax). */
export function QuickAdd({ defaults, placeholder = 'Add a next action…' }: { defaults?: Partial<Action>; placeholder?: string }) {
  const [t, setT] = useState('')
  const [focused, setFocused] = useState(false)
  const contexts = useStore((s) => s.contexts)
  const projects = useStore((s) => s.projects)
  const parsed = t.trim() ? parseQuickAdd(t, { contexts, projects, ref: today() }) : null
  const add = () => {
    if (!parsed || !parsed.title) return
    const { chips: _chips, ...fields } = parsed
    void _chips
    const p = projects.find((x) => x.id === (fields.projectId ?? defaults?.projectId))
    store().newAction({ ...defaults, ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)), title: fields.title, areaId: defaults?.areaId ?? p?.areaId })
    setT('')
  }
  return (
    <Card className="mb-4 no-print">
      <div className="flex items-center gap-2 px-3">
        <Plus size={18} className="text-ink shrink-0" />
        <input value={t} onChange={(e) => setT(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder={placeholder} aria-label="Quick add a next action" className="h-12 flex-1 min-w-0 bg-transparent text-[15px] outline-none placeholder:text-muted/70" />
        {t && <Button size="sm" variant="primary" onClick={add} disabled={!parsed?.title}>Add</Button>}
      </div>
      {parsed && parsed.chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-3 py-2">
          <span className="text-[11px] text-muted">Understood:</span>
          {parsed.chips.map((c, i) => <Chip key={i} tone={c.kind === 'date' ? 'amber' : c.kind === 'project' ? 'ink' : c.kind === 'repeat' ? 'green' : 'muted'}>{c.label}</Chip>)}
        </div>
      )}
      {focused && !t && (
        <div className="border-t border-line px-3 py-2 text-[12px] text-muted">
          Try <code className="rounded bg-surface-2 px-1">Call Sam tomorrow 3pm @calls #offsite p1 15m</code> · <code className="rounded bg-surface-2 px-1">due fri</code> · <code className="rounded bg-surface-2 px-1">start mon</code> · <code className="rounded bg-surface-2 px-1">every week</code>
        </div>
      )}
    </Card>
  )
}

export function NextActions() {
  const data = useStore()
  const { actions, contexts, areas, settings } = data
  const [ctxFilter, setCtxFilter] = useState<ID | 'all'>('all')
  const [areaFilter, setAreaFilter] = useState<ID | ''>('')
  const [timeMax, setTimeMax] = useState<number>(0)
  const [energy, setEnergy] = useState<string>('')
  const [showDone, setShowDone] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const sort = settings.actionSort
  const scope = settings.scopeFilter
  const view = settings.actionView ?? 'list'
  const tableFilter = useCallback((r: TableRow) => !areaFilter || r.areaId === areaFilter, [areaFilter])

  let list = available(data)
  if (ctxFilter !== 'all') list = list.filter((a) => (ctxFilter === 'none' ? !a.contextId : a.contextId === ctxFilter))
  if (areaFilter) list = list.filter((a) => a.areaId === areaFilter)
  // Untagged actions show under both personal and professional.
  if (scope !== 'all') list = list.filter((a) => !a.scope || a.scope === scope)
  if (timeMax) list = list.filter((a) => (a.minutes ?? 0) <= timeMax)
  if (energy) list = list.filter((a) => (a.energy ?? 'med') === energy)
  const sorted = sortActions(list, sort, data)
  const done = actions.filter((a) => a.doneAt).sort((a, b) => (b.doneAt! < a.doneAt! ? -1 : 1)).slice(0, 30)

  const counts = new Map<string, number>()
  available(data).forEach((a) => counts.set(a.contextId ?? 'none', (counts.get(a.contextId ?? 'none') ?? 0) + 1))

  const groups = sort === 'context'
    ? [...contexts.map((c) => ({ key: c.id, title: `${c.emoji} ${c.name}`, items: sorted.filter((a) => a.contextId === c.id) })), { key: 'none', title: 'No context', items: sorted.filter((a) => !a.contextId || !contexts.some((c) => c.id === a.contextId)) }].filter((g) => g.items.length)
    : [{ key: 'all', title: `Sorted by ${SORTS.find((s) => s.value === sort)?.label.toLowerCase()}`, items: sorted }]

  return (
    <>
      <PageHeader
        kicker="engage"
        title="Next Actions"
        icon={<ListChecks size={26} />}
        subtitle="Your menu of options. Choose by context, then time available, then energy, then priority."
        actions={<>
          <Segmented size="sm" value={view} onChange={(actionView) => store().setSettings({ actionView })} options={[
            { value: 'list', label: <span className="inline-flex items-center gap-1"><LayoutList size={14} />List</span> },
            { value: 'table', label: <span className="inline-flex items-center gap-1"><Table2 size={14} />Table</span> },
          ]} />
          <IconButton label="Print this view" onClick={() => window.print()}><Printer size={18} /></IconButton>
        </>}
      />

      {view === 'table' ? (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3 no-print">
            <Select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)} className="w-48 h-9">
              <option value="">All areas</option>
              {areas.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </Select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} className="size-4 accent-[var(--ink)]" />Include done / received</label>
            <span className="text-xs text-muted">Everything you’re doing <i>and</i> everything you’ve delegated.</span>
          </div>
          <ActionTable includeDone={showDone} filter={tableFilter} />
        </>
      ) : (<>

      <div className="mb-4 flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap no-print">
        <Chip active={ctxFilter === 'all'} onClick={() => setCtxFilter('all')}>All · {available(data).length}</Chip>
        {contexts.map((c) => (
          <Chip key={c.id} active={ctxFilter === c.id} onClick={() => setCtxFilter(ctxFilter === c.id ? 'all' : c.id)}>
            {c.emoji} {c.name}{counts.get(c.id) ? ` · ${counts.get(c.id)}` : ''}
          </Chip>
        ))}
      </div>

      <button onClick={() => setFiltersOpen((o) => !o)} className="mb-3 inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 h-9 text-[13px] font-medium text-muted sm:hidden no-print">
        <SlidersHorizontal size={14} />Sort & filter{(timeMax || energy || areaFilter || scope !== 'all' || sort !== 'context') ? ' · on' : ''}
      </button>
      <Card className={cx('mb-4 grid-cols-2 gap-3 p-3 sm:grid sm:grid-cols-5 no-print', filtersOpen ? 'grid' : 'hidden')}>
        <Field label="Sort by">
          <Select value={sort} onChange={(e) => store().setSettings({ actionSort: e.target.value as SortKey })}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
        </Field>
        <Field label="Time available">
          <Select value={timeMax} onChange={(e) => setTimeMax(Number(e.target.value))}>
            <option value={0}>Any</option><option value={5}>≤ 5 min</option><option value={15}>≤ 15 min</option><option value={30}>≤ 30 min</option><option value={60}>≤ 1 hour</option>
          </Select>
        </Field>
        <Field label="Energy">
          <Select value={energy} onChange={(e) => setEnergy(e.target.value)}>
            <option value="">Any</option><option value="low">Low</option><option value="med">Medium</option><option value="high">High</option>
          </Select>
        </Field>
        <Field label="Area">
          <Select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
            <option value="">All areas</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </Select>
        </Field>
        <Field label="Personal / professional">
          <Select value={scope} onChange={(e) => store().setSettings({ scopeFilter: e.target.value as typeof scope })}>
            <option value="all">Both</option><option value="personal">Personal</option><option value="professional">Professional</option>
          </Select>
        </Field>
      </Card>

      <QuickAdd defaults={ctxFilter !== 'all' && ctxFilter !== 'none' ? { contextId: ctxFilter } : undefined} />

      {groups.length === 0 ? (
        <Empty note="nothing here" title="No next actions match these filters." />
      ) : (
        groups.map((g) => (
          <Section key={g.key} title={g.title} count={g.items.length}>
            <ActionList items={g.items} showContext={sort !== 'context'} />
          </Section>
        ))
      )}

      <div className="mt-8 no-print">
        <button onClick={() => setShowDone((s) => !s)} className={cx('text-[13px] font-medium', showDone ? 'text-fg' : 'text-muted hover:text-fg')}>
          {showDone ? 'Hide' : 'Show'} recently completed ({done.length})
        </button>
        {showDone && <div className="mt-3"><ActionList items={done} /></div>}
      </div>
      </>)}
    </>
  )
}
