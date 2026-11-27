import { Lightbulb, Pin, PinOff } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { COACH_MODELS } from '../lib/coaching'
import type { CoachModel } from '../lib/types'
import { Button, Card, Hand, PageHeader, Section } from '../components/ui'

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
    </>
  )
}
