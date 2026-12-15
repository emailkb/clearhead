import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, FileDown, Lightbulb, Pin, PinOff } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { COACH_MODELS } from '../lib/coaching'
import { CARDS, CARD_GROUPS, card } from '../lib/cards'
import { Principle } from '../components/Coaching'
import type { CoachModel } from '../lib/types'
import { Button, Card, Chip, Hand, IconButton, PageHeader, Section } from '../components/ui'

const DECK = CARD_GROUPS.flatMap((g) => g.cards.map((n) => ({ group: g.name, c: card(n)! })))

/** One principle at a time, in group order. Arrows, group chips, or a swipe move through it. */
function Carousel() {
  const [i, setI] = useState(0)
  const touchX = useRef<number | null>(null)
  const step = (d: number) => setI((x) => (x + d + DECK.length) % DECK.length)
  const { group, c } = DECK[i]
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {CARD_GROUPS.map((g) => <Chip key={g.name} active={g.name === group} onClick={() => setI(DECK.findIndex((d) => d.group === g.name))}>{g.name}</Chip>)}
      </div>
      <div
        className="flex items-center gap-2"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX)
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
        }}
      >
        <IconButton label="Previous principle" onClick={() => step(-1)}><ChevronLeft size={18} /></IconButton>
        <div className="min-w-0 flex-1" aria-live="polite"><Principle c={c} label={`${group} · ${i + 1} of ${DECK.length}`} /></div>
        <IconButton label="Next principle" onClick={() => step(1)}><ChevronRight size={18} /></IconButton>
      </div>
    </>
  )
}

/** Print-only: the deck as a short booklet, grouped, for "Save as PDF". */
function PrintablePrinciples() {
  return (
    <article className="hidden text-[11pt] leading-snug print:block">
      <h1 className="text-2xl font-bold">GTD principles</h1>
      <p className="mt-1 text-muted">{CARDS.length} principles from David Allen’s Getting Things Done card deck, in Clearhead’s words. Grouped by the five steps, then purpose and mindset. Numbers match the printed deck.</p>
      <p className="mt-2 text-[10pt]">{CARD_GROUPS.map((g) => `${g.name} (${g.cards.length})`).join(' · ')}</p>
      {CARD_GROUPS.map((g) => (
        <section key={g.name} className="mt-6">
          <h2 className="break-after-avoid border-b-2 border-ink/40 pb-1 text-[13pt] font-bold uppercase tracking-[.08em] text-ink">{g.name}</h2>
          <p className="mb-2 mt-1 break-after-avoid italic text-muted">{g.intro}</p>
          {g.cards.map((n) => {
            const c = card(n)!
            return (
              <div key={n} className="grid break-inside-avoid grid-cols-[2.2rem_1fr] py-1.5">
                <span className="tabular-nums text-muted">#{n}</span>
                <div><b>{c.title}</b><div>{c.text}</div></div>
              </div>
            )
          })}
        </section>
      ))}
    </article>
  )
}

function exportPdf() {
  // The page title becomes the PDF's suggested file name.
  const title = document.title
  document.title = 'Clearhead - GTD principles'
  window.print()
  document.title = title
}

const MESSAGES = [
  { when: 'A calendar item passes without being marked done', say: 'Calendars are for things that expire. Move it to Next Actions, re-schedule it, or cancel it.' },
  { when: 'An active project has no open next action', say: 'Every live project needs at least one next step — or it isn’t really moving.' },
  { when: 'You finish the last action on a project', say: 'Project complete? Or what’s the next action?' },
  { when: 'A waiting-for passes its expected date', say: 'Time to nudge — one tap drafts the follow-up.' },
  { when: 'A someday item reaches its review date', say: 'Reconsider it: activate, keep incubating, or let it go.' },
  { when: 'Seven days since your last de-brief', say: 'Your system is only as trusted as it is current.' },
]

export function Coaching() {
  const pinned = useStore((s) => s.settings.postIt ?? null)
  const pin = (m: CoachModel | null) => store().setSettings({ postIt: m })
  return (
    <>
      <div className="no-print">
        <PageHeader kicker="coaching" title="Coaching" icon={<Lightbulb size={26} />} subtitle="The thinking models behind the system. Pin one and it floats on screen like a Post-it while you work." />
        <div className="grid gap-4 md:grid-cols-3">
          {(Object.keys(COACH_MODELS) as CoachModel[]).map((k) => {
            const m = COACH_MODELS[k]
            const on = pinned === k
            return (
              <Card key={k} className="flex flex-col p-4">
                <Hand className="text-2xl">{m.title}</Hand>
                <p className="text-[13px] text-muted">{m.subtitle}</p>
                <ol className="mt-3 flex-1 space-y-2 text-sm">
                  {m.steps.map((s, i) => (
                    <li key={i}>
                      <span className="mr-1.5 font-semibold text-red">{i + 1}</span>{s.q}
                      {s.a && <ul className="mt-1 space-y-0.5 pl-5 text-[13px] text-muted">{s.a.map((x) => <li key={x}>→ {x}</li>)}</ul>}
                    </li>
                  ))}
                </ol>
                {m.footer && <p className="mt-2 text-[13px] text-muted">{m.footer}</p>}
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant={on ? 'secondary' : 'soft'} onClick={() => pin(on ? null : k)}>{on ? <><PinOff size={14} />Unpin</> : <><Pin size={14} />Pin as Post-it</>}</Button>
                  <a href={m.href}><Button size="sm" variant="ghost">Open</Button></a>
                </div>
              </Card>
            )
          })}
        </div>
        <Section title="Coaching messages" className="mt-8">
          <Card className="divide-y divide-line">
            {MESSAGES.map((m) => (
              <div key={m.when} className="grid gap-1 px-4 py-3 sm:grid-cols-[1fr_1.4fr] sm:gap-4">
                <span className="text-[13px] text-muted">When: {m.when}</span>
                <span className="text-sm">“{m.say}”</span>
              </div>
            ))}
          </Card>
        </Section>
        <Section title="Principles" count={CARDS.length} className="mt-8" right={<Button size="sm" variant="ghost" onClick={exportPdf}><FileDown size={14} />Export PDF</Button>}>
          <p className="mb-3 px-1 text-[13px] text-muted">From David Allen’s GTD card deck. One shows up each day in the <a href="#/habits-daily" className="font-medium text-ink hover:underline">daily review</a>.</p>
          <Carousel />
        </Section>
      </div>
      <PrintablePrinciples />
    </>
  )
}
