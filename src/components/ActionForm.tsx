import { useShallow } from 'zustand/react/shallow'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Action, DateKind, ID, Unit } from '../lib/types'

const REPEATS: [string, string][] = [['1-day', 'Every day'], ['1-week', 'Every week'], ['2-week', 'Every 2 weeks'], ['1-month', 'Every month'], ['3-month', 'Every 3 months'], ['1-year', 'Every year']]
import { store, useStore } from '../lib/store'
import { ACTION_VERBS } from '../lib/triggers'
import { vagueAction } from '../habits/model'
import { today } from '../lib/dates'
import { Chip, Field, Input, Segmented, Select, Textarea, cx } from './ui'

export type ActionDraft = Omit<Action, 'id' | 'createdAt'>

export const blankDraft = (p: Partial<ActionDraft> = {}): ActionDraft => ({ title: '', dateKind: 'asap', personIds: [], ...p })

const DATE_KINDS: { value: DateKind; label: string; help: string }[] = [
  { value: 'asap', label: 'As soon as I can', help: 'Lives on your Next Actions list.' },
  { value: 'on', label: 'Only on…', help: 'Goes on the calendar — the day (and time) it must happen.' },
  { value: 'by', label: 'Due by…', help: 'A deadline. Stays on Next Actions, flagged as it approaches.' },
  { value: 'startBy', label: 'Start by…', help: 'Shows up as “start today” on the date.' },
]

/** Prepend a verb, or swap it if the title already starts with one of ours. */
export function withVerb(title: string, verb: string): string {
  const [first, ...rest] = title.split(' ')
  if (ACTION_VERBS.includes(first)) return [verb, ...rest].join(' ')
  return title ? `${verb} ${title}` : `${verb} `
}

/** GTD Habits: nudge vague next actions ("look into…") toward a concrete step. */
export function WordingHint({ title }: { title: string }) {
  const hint = vagueAction(title)
  return hint ? <p role="status" className="mt-1 text-xs text-amber">{hint}</p> : null
}

export function VerbChips({ onPick }: { onPick: (verb: string) => void }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1 -mx-1 px-1">
      {ACTION_VERBS.map((v) => (
        <Chip key={v} onClick={() => onPick(v)} active={false}>{v}…</Chip>
      ))}
    </div>
  )
}

export function ContextPicker({ value, onChange }: { value?: ID; onChange: (id?: ID) => void }) {
  const contexts = useStore((s) => s.contexts)
  return (
    <div className="flex flex-wrap gap-1.5">
      {contexts.map((c) => (
        <Chip key={c.id} active={value === c.id} onClick={() => onChange(value === c.id ? undefined : c.id)}>
          <span>{c.emoji}</span>{c.name}
        </Chip>
      ))}
    </div>
  )
}

export function PeoplePicker({ value, onChange }: { value: ID[]; onChange: (ids: ID[]) => void }) {
  const people = useStore((s) => s.people)
  const [name, setName] = useState('')
  const add = () => {
    if (!name.trim()) return
    const p = store().newPerson(name.trim())
    onChange([...value, p.id])
    setName('')
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {people.map((p) => (
          <Chip key={p.id} active={value.includes(p.id)} onClick={() => onChange(value.includes(p.id) ? value.filter((x) => x !== p.id) : [...value, p.id])}>{p.name}</Chip>
        ))}
      </div>
      <div className="flex gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New person…" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())} className="h-9" />
        <button type="button" onClick={add} className="shrink-0 grid place-items-center size-9 rounded-xl bg-surface-2 text-muted hover:text-fg" aria-label="Add person"><Plus size={16} /></button>
      </div>
    </div>
  )
}

export function ProjectSelect({ value, onChange }: { value?: ID; onChange: (id?: ID) => void }) {
  const projects = useStore(useShallow((s) => s.projects.filter((p) => p.status === 'active')))
  return (
    <Select value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)}>
      <option value="">No project (single action)</option>
      {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
    </Select>
  )
}

export function AreaSelect({ value, onChange }: { value?: ID; onChange: (id?: ID) => void }) {
  const areas = useStore((s) => s.areas)
  return (
    <Select value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)}>
      <option value="">No area</option>
      {areas.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
    </Select>
  )
}

export function DateKindPicker({ draft, set }: { draft: Pick<ActionDraft, 'dateKind' | 'date' | 'time'>; set: (p: Partial<ActionDraft>) => void }) {
  const current = DATE_KINDS.find((k) => k.value === draft.dateKind)!
  return (
    <div>
      <div className="grid grid-cols-2 gap-1.5">
        {DATE_KINDS.map((k) => (
          <button
            key={k.value}
            type="button"
            onClick={() => set({ dateKind: k.value, date: k.value === 'asap' ? undefined : draft.date ?? today(), time: k.value === 'on' ? draft.time : undefined })}
            className={cx('rounded-xl border px-3 py-2 text-left text-[13px] font-medium transition', draft.dateKind === k.value ? 'border-ink bg-ink-soft text-ink' : 'border-line hover:border-muted')}
          >
            {k.label}
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted">{current.help}</p>
      {draft.dateKind !== 'asap' && (
        <div className="mt-2 flex gap-2">
          <Input type="date" value={draft.date ?? ''} onChange={(e) => set({ date: e.target.value || undefined })} />
          {draft.dateKind === 'on' && <Input type="time" value={draft.time ?? ''} onChange={(e) => set({ time: e.target.value || undefined })} className="max-w-36" />}
        </div>
      )}
    </div>
  )
}

/** The full set of fields for a next action. Used by the editor sheet and the processing wizard. */
export function ActionForm({ draft, set, autoFocus, hideTitle }: { draft: ActionDraft; set: (p: Partial<ActionDraft>) => void; autoFocus?: boolean; hideTitle?: boolean }) {
  const [more, setMore] = useState(!!(draft.notes || draft.minutes || draft.energy || draft.priority || draft.scope || draft.repeat || draft.deferUntil))
  return (
    <div className="space-y-4">
      {!hideTitle && (
        <div>
          <Field label="Next action — the very next physical, visible step">
            <Input autoFocus={autoFocus} value={draft.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Call Sam re: venue quotes" />
          </Field>
          <WordingHint title={draft.title} />
          <VerbChips onPick={(v) => set({ title: withVerb(draft.title, v) })} />
        </div>
      )}
      <Field label="Where / with what? (context)">
        <ContextPicker value={draft.contextId} onChange={(contextId) => set({ contextId })} />
      </Field>
      <Field label="When? — one only">
        <DateKindPicker draft={draft} set={set} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Project"><ProjectSelect value={draft.projectId} onChange={(projectId) => {
          const p = store().projects.find((x) => x.id === projectId)
          set({ projectId, areaId: p?.areaId ?? draft.areaId })
        }} /></Field>
        <Field label="Focus area" hint={draft.projectId ? 'Defaults from the project' : undefined}><AreaSelect value={draft.areaId} onChange={(areaId) => set({ areaId })} /></Field>
      </div>
      {!more ? (
        <button type="button" onClick={() => setMore(true)} className="text-[13px] font-medium text-ink">+ People, time, energy, priority, repeat, hide until, notes</button>
      ) : (
        <div className="space-y-4">
          <Field label="People involved"><PeoplePicker value={draft.personIds} onChange={(personIds) => set({ personIds })} /></Field>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Minutes"><Input type="number" min={0} inputMode="numeric" value={draft.minutes ?? ''} onChange={(e) => set({ minutes: e.target.value ? Number(e.target.value) : undefined })} /></Field>
            <Field label="Energy">
              <Select value={draft.energy ?? ''} onChange={(e) => set({ energy: (e.target.value || undefined) as ActionDraft['energy'] })}>
                <option value="">—</option><option value="low">Low</option><option value="med">Medium</option><option value="high">High</option>
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={draft.priority ?? ''} onChange={(e) => set({ priority: e.target.value ? (Number(e.target.value) as 1 | 2 | 3) : undefined })}>
                <option value="">—</option><option value="1">P1</option><option value="2">P2</option><option value="3">P3</option>
              </Select>
            </Field>
            <Field label="Scope">
              <Select value={draft.scope ?? ''} onChange={(e) => set({ scope: (e.target.value || undefined) as ActionDraft['scope'] })}>
                <option value="">—</option><option value="personal">Personal</option><option value="professional">Professional</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Hide until" hint="Keeps it off Next Actions until this date.">
              <Input type="date" value={draft.deferUntil ?? ''} onChange={(e) => set({ deferUntil: e.target.value || undefined })} />
            </Field>
            <Field label="Repeat" hint={draft.repeat ? (draft.repeat.from === 'completion' ? 'Next one counts from the day you finish.' : 'Keeps a fixed schedule.') : 'A fresh copy appears when you complete it.'}>
              <div className="flex gap-1.5">
                <Select value={draft.repeat ? `${draft.repeat.n}-${draft.repeat.unit}` : ''} onChange={(e) => {
                  if (!e.target.value) return set({ repeat: undefined })
                  const [n, unit] = e.target.value.split('-')
                  set({ repeat: { n: Number(n), unit: unit as Unit['unit'], from: draft.repeat?.from ?? 'completion' } })
                }}>
                  <option value="">Doesn’t repeat</option>
                  {REPEATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  {draft.repeat && !REPEATS.some(([v]) => v === `${draft.repeat!.n}-${draft.repeat!.unit}`) && <option value={`${draft.repeat.n}-${draft.repeat.unit}`}>Every {draft.repeat.n} {draft.repeat.unit}s</option>}
                </Select>
                {draft.repeat && (
                  <Select value={draft.repeat.from} onChange={(e) => set({ repeat: { ...draft.repeat!, from: e.target.value as 'completion' | 'schedule' } })} className="w-36">
                    <option value="completion">after done</option><option value="schedule">on schedule</option>
                  </Select>
                )}
              </div>
            </Field>
          </div>
          <Field label="Notes"><Textarea value={draft.notes ?? ''} onChange={(e) => set({ notes: e.target.value || undefined })} className="min-h-20" /></Field>
        </div>
      )}
    </div>
  )
}

export { Segmented }
