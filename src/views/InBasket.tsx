import { useRef, useState } from 'react'
import { ArrowRight, ChevronDown, Inbox, Trash2, Wind, Workflow } from 'lucide-react'
import { MindSweep } from '../components/MindSweep'
import { InputsSkyline } from '../components/Diagrams'
import { store, useStore } from '../lib/store'
import { go } from '../lib/router'
import { ageLabel } from '../lib/dates'
import { FULL_TRIGGERS, QUICK_TRIGGERS } from '../lib/triggers'
import { Button, Card, Chip, Empty, Hand, IconButton, InlineEdit, PageHeader, Section, cx } from '../components/ui'

export function InBasket() {
  const inbox = useStore((s) => s.inbox)
  const [text, setText] = useState('')
  const [prompt, setPrompt] = useState<string | null>(null)
  const [full, setFull] = useState(false)
  const [sweep, setSweep] = useState(false)
  const ta = useRef<HTMLTextAreaElement>(null)
  const lines = text.split('\n').filter((l) => l.trim()).length

  const add = (thenProcess: boolean) => {
    if (text.trim()) {
      store().capture(text)
      store().toast(`${lines} item${lines === 1 ? '' : 's'} added to In`)
      setText('')
    }
    if (thenProcess) go('/process')
  }

  const focusPrompt = (p: string) => { setPrompt(p); ta.current?.focus() }

  return (
    <>
      <PageHeader kicker="collect" title="What’s on your mind…?" icon={<Inbox size={26} />} subtitle="Get it all out of your head. Don’t decide anything yet — just capture, one thought per line."
        actions={<Button variant="soft" onClick={() => setSweep(true)}><Wind size={16} />Guided mind sweep</Button>} />
      <MindSweep open={sweep} onClose={() => setSweep(false)} />
      <InputsSkyline />
      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <div>
          <Card className="overflow-hidden">
            {prompt && (
              <div className="flex items-center gap-2 border-b border-line bg-green-soft/60 px-4 py-2">
                <Hand tone="green" className="text-lg">{prompt}</Hand>
                <button className="ml-auto text-xs text-muted hover:text-fg" onClick={() => setPrompt(null)}>clear</button>
              </div>
            )}
            <textarea
              ref={ta}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); add(false) } }}
              placeholder={'Call mom about the weekend\nIdea for the team offsite\nPrinter is out of toner…'}
              rows={9}
              className="block w-full resize-y bg-transparent px-5 py-3 text-[16px] leading-[32px] outline-none placeholder:text-muted/60"
              style={{ backgroundImage: 'linear-gradient(transparent 31px, var(--line) 31px)', backgroundSize: '100% 32px', backgroundAttachment: 'local', backgroundPositionY: '12px' }}
            />
            <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
              <span className="mr-auto text-xs text-muted">{lines ? `${lines} item${lines > 1 ? 's' : ''} ready` : 'Tip: ⌘/Ctrl + Enter adds'}</span>
              <Button variant="secondary" onClick={() => add(false)} disabled={!text.trim()}><Inbox size={16} />Add to in-basket</Button>
              <Button variant="primary" onClick={() => add(true)} disabled={!text.trim() && !inbox.length}><Workflow size={16} />Process now</Button>
            </div>
          </Card>

          <Section title="In-basket" count={inbox.length} tone="red" className="mt-6" right={inbox.length > 0 && <a href="#/process" className="inline-flex items-center gap-1 text-[13px] font-medium text-ink">Process one at a time <ArrowRight size={14} /></a>}>
            {inbox.length === 0 ? (
              <Empty note="in-basket empty" title="Everything has been processed. Mind like water." />
            ) : (
              <Card className="divide-y divide-line overflow-hidden">
                {inbox.map((i, idx) => (
                  <div key={i.id} className="group flex items-center gap-3 px-4 py-2.5">
                    <span className="w-5 text-right text-xs tabular-nums text-muted">{idx + 1}</span>
                    <div className="min-w-0 flex-1"><InlineEdit value={i.text} onSave={(v) => store().patch('inbox', i.id, { text: v })} className="text-[15px] sm:text-sm" /></div>
                    {i.source && i.source !== 'capture' && <Chip tone="ink">{i.source}</Chip>}
                    <span className="text-[11px] text-muted">{ageLabel(i.createdAt)}</span>
                    <IconButton label="Delete" onClick={() => store().remove('inbox', i.id, i.text)} className="sm:opacity-0 group-hover:opacity-100"><Trash2 size={15} /></IconButton>
                  </div>
                ))}
              </Card>
            )}
          </Section>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <Hand tone="green" className="text-xl">Quick trigger list</Hand>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_TRIGGERS.map((t) => (
                <button key={t.label} onClick={() => focusPrompt(t.hint)} className={cx('rounded-full border px-3 py-1 text-[13px] font-medium transition', prompt === t.hint ? 'border-green bg-green-soft text-green' : 'border-line hover:border-green hover:text-green')}>
                  {t.label}
                </button>
              ))}
            </div>
          </Card>
          <Card className="overflow-hidden">
            <button onClick={() => setFull((f) => !f)} className="flex w-full items-center justify-between px-4 py-3 text-left">
              <Hand tone="green" className="text-xl">Full trigger list</Hand>
              <ChevronDown size={18} className={cx('text-muted transition', full && 'rotate-180')} />
            </button>
            {full && (
              <div className="max-h-[50vh] overflow-y-auto scroll-thin border-t border-line px-4 py-3 space-y-3">
                {FULL_TRIGGERS.map((g) => (
                  <div key={g.group}>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">{g.group}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {g.items.map((it) => (
                        <button key={it} onClick={() => focusPrompt(it)} className="rounded-lg px-2 py-0.5 text-[12.5px] text-fg/80 hover:bg-green-soft hover:text-green">{it}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </aside>
      </div>
    </>
  )
}
