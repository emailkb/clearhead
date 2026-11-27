import { Mail, MessageSquare, Phone, Plus, Send, StickyNote, Trash2, Users } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { ui } from '../lib/ui'
import { ageLabel } from '../lib/dates'
import type { CommMethod } from '../lib/types'
import { openComm } from '../components/GlobalSheets'
import { Button, Card, Chip, Empty, IconButton, PageHeader, Section } from '../components/ui'

const ICON: Record<CommMethod, typeof Mail> = { email: Mail, phone: Phone, text: MessageSquare, note: StickyNote, agenda: Users }

export function Communicate() {
  const data = useStore()
  const drafts = data.comms.filter((c) => !c.sentAt).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const sent = data.comms.filter((c) => c.sentAt).sort((a, b) => b.sentAt!.localeCompare(a.sentAt!)).slice(0, 25)
  const person = (id?: string) => data.people.find((p) => p.id === id)

  const send = (id: string) => {
    const c = data.comms.find((x) => x.id === id)!
    const s = store()
    s.patch('comms', c.id, { sentAt: new Date().toISOString() })
    if (c.expectReply) s.newWaiting({ title: c.subject, personId: c.personId, projectId: c.projectId, method: c.method })
    openComm(c.method, c.to, c.subject, c.body)
    s.toast(c.expectReply ? 'Sent — tracking on Waiting For' : 'Sent')
  }

  return (
    <>
      <PageHeader kicker="connect" title="Communicate" icon={<MessageSquare size={26} />} subtitle="Delegate and follow up in one place. Anything that expects a response lands on Waiting For automatically."
        actions={<Button variant="primary" onClick={() => ui().set({ compose: {} })}><Plus size={16} />Compose</Button>} />
      <Section title="Outbox — drafts" count={drafts.length}>
        {drafts.length === 0 ? <Empty note="outbox empty" title="No unsent communications." /> : (
          <Card className="divide-y divide-line">
            {drafts.map((c) => {
              const Icon = ICON[c.method]
              return (
                <div key={c.id} className="group flex items-start gap-3 px-3.5 py-3">
                  <span className="grid place-items-center size-9 shrink-0 rounded-xl bg-ink-soft text-ink"><Icon size={16} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{c.subject}</div>
                    <div className="mt-0.5 text-xs text-muted">to {person(c.personId)?.name ?? c.to ?? '—'} · {ageLabel(c.createdAt)}{c.expectReply && ' · expects reply'}</div>
                    {c.body && <p className="mt-1 line-clamp-2 text-[13px] text-muted">{c.body}</p>}
                  </div>
                  <Button size="sm" variant="primary" onClick={() => send(c.id)}><Send size={14} />Send</Button>
                  <IconButton label="Delete" onClick={() => store().remove('comms', c.id, c.subject)}><Trash2 size={16} /></IconButton>
                </div>
              )
            })}
          </Card>
        )}
      </Section>
      <Section title="Recently sent" count={sent.length}>
        {sent.length === 0 ? <p className="px-1 text-sm text-muted">Nothing sent yet.</p> : (
          <Card className="divide-y divide-line">
            {sent.map((c) => {
              const Icon = ICON[c.method]
              return (
                <div key={c.id} className="flex items-center gap-3 px-3.5 py-2.5 text-sm">
                  <Icon size={15} className="text-muted" />
                  <span className="flex-1 truncate">{c.subject}</span>
                  <span className="text-xs text-muted">{person(c.personId)?.name ?? c.to}</span>
                  {c.expectReply && <Chip tone="amber">waiting</Chip>}
                </div>
              )
            })}
          </Card>
        )}
      </Section>
    </>
  )
}
