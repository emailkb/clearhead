import { useState } from 'react'
import { Inbox, Plus, Sparkles, Star, Trash2, FolderKanban, Clock } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { addDays, relDate, today } from '../lib/dates'
import type { SomedayItem, SomedayReview } from '../lib/types'
import { AreaSelect } from '../components/ActionForm'
import { go } from '../lib/router'
import { Button, Card, Chip, Empty, Field, IconButton, InlineEdit, Input, PageHeader, Section, Segmented, Sheet, cx } from '../components/ui'

function AddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [areaId, setAreaId] = useState<string | undefined>()
  const [review, setReview] = useState<SomedayReview>('weekly')
  const [date, setDate] = useState('')
  const [every, setEvery] = useState(30)
  const [vision, setVision] = useState(false)
  const save = () => {
    store().newSomeday({ title: title.trim(), areaId, inVision: vision, review, reviewDate: review === 'date' ? date || undefined : undefined, everyDays: review === 'every' ? every : undefined })
    setTitle(''); onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Someday / maybe" footer={<Button variant="primary" disabled={!title.trim()} onClick={save}>Save</Button>}>
      <div className="space-y-4">
        <Field label="Item"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Learn Italian, kayak trip, write a book…" /></Field>
        <Field label="Focus area"><AreaSelect value={areaId} onChange={setAreaId} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={vision} onChange={(e) => setVision(e.target.checked)} className="size-4 accent-[var(--ink)]" />Include in ideal vision</label>
        <Field label="Remind / review this how?">
          <Segmented value={review} onChange={setReview} options={[{ value: 'weekly', label: 'Weekly review' }, { value: 'date', label: 'Future date' }, { value: 'every', label: 'Every…' }]} />
        </Field>
        {review === 'date' && <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />}
        {review === 'every' && <div className="flex items-center gap-2"><Input type="number" min={1} value={every} onChange={(e) => setEvery(Number(e.target.value) || 1)} className="w-24" /><span className="text-sm text-muted">days</span></div>}
      </div>
    </Sheet>
  )
}

export function SomedayRow({ s }: { s: SomedayItem }) {
  const area = useStore((st) => st.areas.find((a) => a.id === s.areaId))
  const due = s.review !== 'weekly' && s.reviewDate && s.reviewDate <= today()
  const st = store()
  return (
    <div className="group flex items-start gap-3 px-3.5 py-3">
      <button aria-label="Toggle ideal vision" onClick={() => st.patch('someday', s.id, { inVision: !s.inVision })} className={cx('mt-0.5 transition', s.inVision ? 'text-amber' : 'text-line hover:text-amber')}>
        <Star size={20} fill={s.inVision ? 'currentColor' : 'none'} />
      </button>
      <div className="min-w-0 flex-1">
        <InlineEdit value={s.title} onSave={(title) => st.patch('someday', s.id, { title })} className="text-[15px] sm:text-sm" />
        <div className="mt-1 flex flex-wrap gap-1.5">
          {area && <Chip><span className="size-1.5 rounded-full" style={{ background: area.color }} />{area.title}</Chip>}
          {s.review === 'weekly' && <Chip>weekly review</Chip>}
          {s.review !== 'weekly' && s.reviewDate && <Chip tone={due ? 'red' : 'ink'}><Clock size={11} />{due ? 'reconsider now' : `review ${relDate(s.reviewDate)}`}{s.review === 'every' ? ` · every ${s.everyDays}d` : ''}</Chip>}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5 no-print">
          <Chip tone="green" onClick={() => { st.capture(s.title, 'review'); st.remove('someday', s.id); st.toast('Activated → In-basket for processing') }}><Inbox size={11} />Activate</Chip>
          <Chip tone="ink" onClick={() => { const p = st.newProject({ title: s.title, areaId: s.areaId }); st.remove('someday', s.id); go(`/projects/${p.id}`) }}><FolderKanban size={11} />Make it a project</Chip>
          {s.review !== 'weekly' && <Chip onClick={() => st.patch('someday', s.id, { reviewDate: addDays(today(), s.everyDays ?? 30) })}>Keep incubating</Chip>}
        </div>
      </div>
      <IconButton label="Delete" onClick={() => st.remove('someday', s.id, s.title)} className="sm:opacity-0 group-hover:opacity-100"><Trash2 size={16} /></IconButton>
    </div>
  )
}

export function Someday() {
  const items = useStore((s) => s.someday)
  const areas = useStore((s) => s.areas)
  const [open, setOpen] = useState(false)
  const [visionOnly, setVisionOnly] = useState(false)
  const list = visionOnly ? items.filter((i) => i.inVision) : items
  const groups = [...areas.map((a) => ({ key: a.id, title: a.title, items: list.filter((i) => i.areaId === a.id) })), { key: '', title: 'No area', items: list.filter((i) => !i.areaId || !areas.some((a) => a.id === i.areaId)) }].filter((g) => g.items.length)
  return (
    <>
      <PageHeader kicker="incubate" title="Someday / Maybe" icon={<Sparkles size={26} />} subtitle="Ideas you’re not committed to yet. Parked without guilt, reviewed weekly — or on the date you choose."
        actions={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} />Add</Button>} />
      <Segmented className="mb-5" value={visionOnly ? 'vision' : 'all'} onChange={(v) => setVisionOnly(v === 'vision')} options={[{ value: 'all', label: `All · ${items.length}` }, { value: 'vision', label: '★ Ideal vision' }]} />
      {groups.length === 0 ? <Empty note="room to dream" title="Nothing incubating yet." /> : groups.map((g) => (
        <Section key={g.key} title={g.title} count={g.items.length}>
          <Card className="divide-y divide-line overflow-hidden">{g.items.map((s) => <SomedayRow key={s.id} s={s} />)}</Card>
        </Section>
      ))}
      <AddSheet open={open} onClose={() => setOpen(false)} />
    </>
  )
}
