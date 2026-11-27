import { useState } from 'react'
import { Check, Hourglass, Mail, Pencil, Plus, Printer, Trash2 } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { ageLabel, relDate, today } from '../lib/dates'
import type { WaitingFor } from '../lib/types'
import { openComm } from '../components/GlobalSheets'
import { ProjectSelect } from '../components/ActionForm'
import { Button, Card, Chip, Empty, Field, IconButton, InlineEdit, Input, PageHeader, Section, Segmented, Select, Sheet, cx } from '../components/ui'

function WaitingSheet({ item, onClose }: { item: WaitingFor | 'new' | null; onClose: () => void }) {
  const people = useStore((s) => s.people)
  const editing = item && item !== 'new' ? item : null
  const [draft, setDraft] = useState<Partial<WaitingFor>>({})
  const v = { ...(editing ?? {}), ...draft }
  if (!item) return null
  const save = () => {
    if (editing) store().patch('waiting', editing.id, draft)
    else store().newWaiting({ title: v.title?.trim() ?? '', ...draft })
    setDraft({}); onClose()
  }
  return (
    <Sheet open onClose={() => { setDraft({}); onClose() }} title={editing ? 'Waiting for' : 'New waiting for'} footer={<Button variant="primary" disabled={!v.title?.trim()} onClick={save}>Save</Button>}>
      <div className="space-y-4">
        <Field label="What are you waiting for?"><Input value={v.title ?? ''} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="From whom">
            <Select value={v.personId ?? ''} onChange={(e) => setDraft((d) => ({ ...d, personId: e.target.value || undefined }))}>
              <option value="">—</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
          <Field label="Expected by"><Input type="date" value={v.expectedBy ?? ''} onChange={(e) => setDraft((d) => ({ ...d, expectedBy: e.target.value || undefined }))} /></Field>
        </div>
        <Field label="Project tie"><ProjectSelect value={v.projectId} onChange={(projectId) => setDraft((d) => ({ ...d, projectId }))} /></Field>
        <Field label="Notes"><Input value={v.notes ?? ''} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} /></Field>
      </div>
    </Sheet>
  )
}

export function Waiting() {
  const data = useStore()
  const [tab, setTab] = useState<'open' | 'received'>('open')
  const [group, setGroup] = useState<'person' | 'date'>('person')
  const [edit, setEdit] = useState<WaitingFor | 'new' | null>(null)
  const t = today()
  const list = data.waiting.filter((w) => (tab === 'open' ? !w.receivedAt : !!w.receivedAt)).sort((a, b) => (a.expectedBy ?? '9999').localeCompare(b.expectedBy ?? '9999'))
  const person = (id?: string) => data.people.find((p) => p.id === id)
  const groups = group === 'person'
    ? Object.entries(list.reduce<Record<string, WaitingFor[]>>((acc, w) => { const k = w.personId ?? ''; (acc[k] ??= []).push(w); return acc }, {})).map(([k, items]) => ({ key: k, title: person(k)?.name ?? 'Unassigned', items }))
    : [{ key: 'all', title: 'By expected date', items: list }]

  const nudge = (w: WaitingFor) => {
    const p = person(w.personId)
    openComm('email', p?.email, `Following up: ${w.title}`, `Hi ${p?.name.split(' ')[0] ?? ''},\n\nJust checking in on “${w.title}”.\n\nThanks!`)
  }

  return (
    <>
      <PageHeader kicker="organize" title="Waiting For" icon={<Hourglass size={26} />} subtitle="Everything you’ve handed off or are expecting from others — tracked, so you can stop holding it in your head."
        actions={<><IconButton label="Print" onClick={() => window.print()}><Printer size={18} /></IconButton><Button variant="primary" onClick={() => setEdit('new')}><Plus size={16} />Add</Button></>} />
      <div className="mb-5 flex flex-wrap gap-2 no-print">
        <Segmented value={tab} onChange={setTab} options={[{ value: 'open', label: `Outstanding · ${data.waiting.filter((w) => !w.receivedAt).length}` }, { value: 'received', label: 'Received' }]} />
        <Segmented value={group} onChange={setGroup} options={[{ value: 'person', label: 'By person' }, { value: 'date', label: 'By date' }]} />
      </div>
      {list.length === 0 ? <Empty note="all clear" title={tab === 'open' ? 'You’re not waiting on anyone.' : 'Nothing received yet.'} /> : groups.map((g) => (
        <Section key={g.key} title={g.title} count={g.items.length}>
          <Card className="divide-y divide-line overflow-hidden">
            {g.items.map((w) => {
              const late = !w.receivedAt && w.expectedBy && w.expectedBy < t
              const proj = data.projects.find((p) => p.id === w.projectId)
              return (
                <div key={w.id} className="group flex items-start gap-3 px-3.5 py-3">
                  <button aria-label="Mark received" onClick={() => store().patch('waiting', w.id, { receivedAt: w.receivedAt ? undefined : new Date().toISOString() })} className={cx('mt-0.5 grid place-items-center size-[22px] shrink-0 rounded-full border-2 transition', w.receivedAt ? 'border-green bg-green text-on-ink' : 'border-amber/70 hover:border-green')}>
                    {w.receivedAt && <Check size={13} strokeWidth={3} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <InlineEdit value={w.title} onSave={(title) => store().patch('waiting', w.id, { title })} className={cx('text-[15px] sm:text-sm', w.receivedAt && 'line-through text-muted')} />
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {group === 'date' && person(w.personId) && <Chip>{person(w.personId)!.name}</Chip>}
                      <Chip>delegated {ageLabel(w.delegatedAt)} ago</Chip>
                      {w.expectedBy && <Chip tone={late ? 'red' : 'amber'}>expected {relDate(w.expectedBy)}</Chip>}
                      {proj && <Chip tone="ink">{proj.title}</Chip>}
                      {w.method && <Chip>{w.method}</Chip>}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-0.5 no-print">
                    <IconButton label="Edit" onClick={() => setEdit(w)}><Pencil size={16} /></IconButton>
                    {!w.receivedAt && <IconButton label="Nudge" onClick={() => nudge(w)}><Mail size={16} /></IconButton>}
                    <IconButton label="Delete" onClick={() => store().remove('waiting', w.id, w.title)} className="sm:opacity-0 group-hover:opacity-100"><Trash2 size={16} /></IconButton>
                  </div>
                </div>
              )
            })}
          </Card>
        </Section>
      ))}
      <WaitingSheet item={edit} onClose={() => setEdit(null)} />
    </>
  )
}
