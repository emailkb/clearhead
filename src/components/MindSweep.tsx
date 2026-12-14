import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { store } from '../lib/store'
import { FULL_TRIGGERS, QUICK_TRIGGERS } from '../lib/triggers'
import { Button, Hand, Sheet, Textarea } from './ui'
import { today } from '../lib/dates'

const STEPS = [{ group: 'Warm-up: what’s loudest?', items: QUICK_TRIGGERS.map((t) => t.label.replace('?', '')) }, ...FULL_TRIGGERS]

/** Guided mind sweep: one trigger group per screen, capture as you go, everything lands in In. */
export function MindSweep({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [total, setTotal] = useState(0)
  const flush = () => {
    const n = text.split('\n').filter((l) => l.trim()).length
    if (n) { store().capture(text, 'capture'); setTotal((t) => t + n) }
    setText('')
  }
  // GTD Habits move 3 (a full mind sweep); keeps the first date if already done.
  const finish = () => { flush(); store().setHabits({ moves: { 3: today(), ...store().habits.moves } }); store().toast(`Mind sweep done — ${total + text.split('\n').filter((l) => l.trim()).length} items in In`); setI(0); setTotal(0); onClose() }
  const step = STEPS[i]
  const last = i === STEPS.length - 1
  return (
    <Sheet
      open={open}
      onClose={() => { flush(); onClose() }}
      wide
      title={<span>Guided mind sweep <span className="ml-1 text-sm font-normal text-muted tabular-nums">{i + 1} / {STEPS.length}</span></span>}
      footer={
        <>
          <span className="mr-auto self-center text-xs text-muted tabular-nums">{total} captured so far</span>
          <Button variant="ghost" disabled={i === 0} onClick={() => { flush(); setI((x) => x - 1) }}><ArrowLeft size={16} />Back</Button>
          {last ? <Button variant="green" onClick={finish}><Check size={16} />Finish</Button> : <Button variant="primary" onClick={() => { flush(); setI((x) => x + 1) }}>Next<ArrowRight size={16} /></Button>}
        </>
      }
    >
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-green transition-all" style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>
      <Hand tone="green" className="mt-4 block text-2xl">{step.group}</Hand>
      <p className="mt-1 text-[13px] text-muted">Read each prompt and write down anything it brings up, one thing per line. Don’t organize yet. If nothing comes, move on.</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {step.items.map((it) => <span key={it} className="rounded-full border border-dashed border-line px-2.5 py-0.5 text-[13px]">{it}</span>)}
      </div>
      <Textarea key={i} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="One thought per line…" className="mt-4 min-h-36 text-base" aria-label={`Capture for ${step.group}`} />
    </Sheet>
  )
}
