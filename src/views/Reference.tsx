import { useState } from 'react'
import { ArrowLeft, BookOpen, ClipboardList, Plus, Printer, RotateCcw, Trash2, X } from 'lucide-react'
import { store, uid, useStore } from '../lib/store'
import { go, useRoute } from '../lib/router'
import type { RefList } from '../lib/types'
import { AreaSelect } from '../components/ActionForm'
import { Button, Card, CheckCircle, Chip, Empty, Hand, IconButton, InlineEdit, PageHeader, Segmented, cx } from '../components/ui'

export function Reference() {
  const [, id] = useRoute()
  return id ? <ListDetail id={id} /> : <Lists />
}

function Lists() {
  const lists = useStore((s) => s.lists)
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState<RefList['kind']>('reference')
  const [tab, setTab] = useState<'all' | RefList['kind']>('all')
  const add = () => { if (!title.trim()) return; const l = store().newList(title.trim(), kind); setTitle(''); go(`/reference/${l.id}`) }
  const shown = lists.filter((l) => tab === 'all' || l.kind === tab)
  return (
    <>
      <PageHeader kicker="organize" title="Reference & Checklists" icon={<BookOpen size={26} />} subtitle="Information you want to keep — and reusable checklists for things you do again and again." />
      <Card className="mb-5 flex flex-wrap items-center gap-2 p-2 pl-3 no-print">
        <Plus size={18} className="text-ink" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="New list — Books to read, Travel checklist…" className="h-10 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/70" />
        <Segmented size="sm" value={kind} onChange={setKind} options={[{ value: 'reference', label: 'Reference' }, { value: 'checklist', label: 'Checklist' }]} />
        {title && <Button size="sm" variant="primary" onClick={add}>Create</Button>}
      </Card>
      <Segmented className="mb-4" value={tab} onChange={setTab} options={[{ value: 'all', label: 'All' }, { value: 'reference', label: 'Reference' }, { value: 'checklist', label: 'Checklists' }]} />
      {shown.length === 0 ? <Empty note="file it" title="No lists yet." /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((l) => (
            <a key={l.id} href={`#/reference/${l.id}`} className="card rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex items-center gap-2">
                {l.kind === 'checklist' ? <ClipboardList size={17} className="text-green" /> : <BookOpen size={17} className="text-ink" />}
                <span className="flex-1 truncate font-semibold">{l.title}</span>
                <Chip>{l.items.length}</Chip>
              </div>
              <ul className="mt-2 space-y-0.5 text-[13px] text-muted">{l.items.slice(0, 3).map((i) => <li key={i.id} className="truncate">• {i.text}</li>)}</ul>
            </a>
          ))}
        </div>
      )}
    </>
  )
}

function ListDetail({ id }: { id: string }) {
  const l = useStore((s) => s.lists.find((x) => x.id === id))
  const [text, setText] = useState('')
  if (!l) return <Empty title="List not found."><Button onClick={() => go('/reference')}>Back</Button></Empty>
  const s = store()
  const set = (p: Partial<RefList>) => s.patch('lists', l.id, p)
  const add = () => { if (!text.trim()) return; set({ items: [...l.items, ...text.split('\n').filter((t) => t.trim()).map((t) => ({ id: uid(), text: t.trim() }))] }); setText('') }
  const done = l.items.filter((i) => i.done).length
  return (
    <>
      <button onClick={() => go('/reference')} className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-fg no-print"><ArrowLeft size={15} />Reference</button>
      <div className="mb-5 anim-rise">
        <Hand tone={l.kind === 'checklist' ? 'green' : 'ink'} className="text-xl">{l.kind}</Hand>
        <InlineEdit value={l.title} onSave={(title) => set({ title })} className="text-[26px] sm:text-[30px] font-semibold tracking-tight" />
        <div className="mt-3 flex flex-wrap items-center gap-2 no-print">
          <Segmented size="sm" value={l.kind} onChange={(kind) => set({ kind })} options={[{ value: 'reference', label: 'Reference' }, { value: 'checklist', label: 'Checklist' }]} />
          <div className="w-48"><AreaSelect value={l.areaId} onChange={(areaId) => set({ areaId })} /></div>
          {l.kind === 'checklist' && done > 0 && <Button size="sm" variant="ghost" onClick={() => set({ items: l.items.map((i) => ({ ...i, done: false })) })}><RotateCcw size={14} />Reset ({done}/{l.items.length})</Button>}
          <IconButton label="Print" onClick={() => window.print()}><Printer size={17} /></IconButton>
          <IconButton label="Delete list" onClick={() => { s.remove('lists', l.id, l.title); go('/reference') }}><Trash2 size={17} /></IconButton>
        </div>
      </div>
      {l.kind === 'checklist' && l.items.length > 0 && (
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-green transition-all" style={{ width: `${(done / l.items.length) * 100}%` }} /></div>
      )}
      <Card className="divide-y divide-line overflow-hidden">
        {l.items.map((i) => (
          <div key={i.id} className="group flex items-center gap-3 px-3.5 py-2.5">
            {l.kind === 'checklist' ? <CheckCircle checked={!!i.done} label={i.text} onChange={() => set({ items: l.items.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)) })} /> : <span className="size-1.5 rounded-full bg-ink/50" />}
            <div className="min-w-0 flex-1"><InlineEdit value={i.text} onSave={(t) => set({ items: l.items.map((x) => (x.id === i.id ? { ...x, text: t } : x)) })} className={cx('text-[15px] sm:text-sm', i.done && 'line-through text-muted')} /></div>
            <button className="sm:opacity-0 group-hover:opacity-100 text-muted hover:text-red no-print" aria-label="Remove" onClick={() => set({ items: l.items.filter((x) => x.id !== i.id) })}><X size={15} /></button>
          </div>
        ))}
        <div className="flex items-center gap-2 px-3.5 py-1 no-print">
          <Plus size={16} className="text-muted" />
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} onPaste={(e) => { const t = e.clipboardData.getData('text'); if (t.includes('\n')) { e.preventDefault(); setText(t) } }} placeholder="Add item (paste many lines at once)" className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70" />
        </div>
      </Card>
      <Card className="mt-4 p-4">
        <Hand className="text-lg">Notes</Hand>
        <InlineEdit multiline value={l.notes ?? ''} placeholder="Anything else worth keeping…" onSave={(notes) => set({ notes })} className="mt-1 text-sm" />
      </Card>
    </>
  )
}
