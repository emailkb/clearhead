import { useEffect, useRef, useState } from 'react'
import { Bell, Bookmark, Download, Monitor, Share2, Moon, Plus, Repeat, Settings as Cog, Sparkles, Sun, Trash2, Upload } from 'lucide-react'
import { store, uid, useStore } from '../lib/store'
import { pickData } from '../lib/store'
import { chime } from '../lib/useAlarms'
import { daysSinceBackup } from '../lib/selectors'
import type { Data, Rule } from '../lib/types'
import { Button, Card, Field, IconButton, Input, Kbd, PageHeader, Section, Segmented, Select } from '../components/ui'

export function Settings() {
  const data = useStore()
  const s = store()
  const fileRef = useRef<HTMLInputElement>(null)
  const [ctx, setCtx] = useState({ name: '', emoji: '📍' })
  const [persisted, setPersisted] = useState<boolean | null>(null)
  useEffect(() => { navigator.storage?.persisted?.().then(setPersisted) }, [])
  const sinceBackup = daysSinceBackup({ ...data, settings: { ...data.settings, sample: false } })
  const [rule, setRule] = useState<Omit<Rule, 'id' | 'enabled'>>({ match: '', createTitle: '', offsetDays: -3, dateKind: 'on' })

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(pickData(data), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `clearhead-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    s.setSettings({ lastExportAt: new Date().toISOString() })
    URL.revokeObjectURL(a.href)
  }
  const importJson = async (f: File) => {
    try {
      const parsed = JSON.parse(await f.text()) as Data
      if (!parsed || !Array.isArray(parsed.actions) || !Array.isArray(parsed.projects)) throw new Error('Not a Clearhead export')
      s.importData(parsed)
      s.toast('Imported', true)
    } catch (e) {
      s.toast(`Import failed: ${(e as Error).message}`)
    }
  }

  return (
    <>
      <PageHeader kicker="make it yours" title="Settings" icon={<Cog size={26} />} />

      <Section title="Appearance">
        <Card className="p-4">
          <Segmented value={data.settings.theme} onChange={(theme) => s.setSettings({ theme })} options={[
            { value: 'system', label: <span className="inline-flex items-center gap-1.5"><Monitor size={14} />System</span> },
            { value: 'light', label: <span className="inline-flex items-center gap-1.5"><Sun size={14} />Light</span> },
            { value: 'dark', label: <span className="inline-flex items-center gap-1.5"><Moon size={14} />Dark</span> },
          ]} />
        </Card>
      </Section>

      <Section title="Rhythm">
        <Card className="grid gap-4 p-4 sm:grid-cols-2">
          <Field label="Weekly de-brief day" hint="Default de-briefing process is weekly — pick the day that suits you.">
            <Select value={data.settings.reviewDay} onChange={(e) => s.setSettings({ reviewDay: Number(e.target.value) })}>
              {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d, i) => <option key={d} value={i}>{d}</option>)}
            </Select>
          </Field>
          <Field label="“Do it now” timer" hint="The two-minute rule — adjust if you like.">
            <Select value={data.settings.twoMinuteSeconds} onChange={(e) => s.setSettings({ twoMinuteSeconds: Number(e.target.value) })}>
              {[60, 120, 180, 300].map((n) => <option key={n} value={n}>{n / 60} minute{n === 60 ? '' : 's'}</option>)}
            </Select>
          </Field>
        </Card>
      </Section>

      <Section title="Alarms">
        <Card className="p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Segmented value={data.settings.alarms ? 'on' : 'off'} onChange={async (v) => {
              if (v === 'on' && 'Notification' in window && Notification.permission === 'default') await Notification.requestPermission()
              s.setSettings({ alarms: v === 'on' })
              if (v === 'on') chime()
            }} options={[{ value: 'off', label: 'Off' }, { value: 'on', label: <span className="inline-flex items-center gap-1.5"><Bell size={14} />On</span> }]} />
            <Select value={data.settings.alarmLeadMin ?? 10} onChange={(e) => s.setSettings({ alarmLeadMin: Number(e.target.value) })} className="w-44 h-9" disabled={!data.settings.alarms}>
              {[0, 5, 10, 15, 30, 60].map((n) => <option key={n} value={n}>{n ? `${n} min before` : 'At start time'}</option>)}
            </Select>
            <span className="text-xs text-muted">Notifications: {'Notification' in window ? Notification.permission : 'not supported here'}</span>
          </div>
          <p className="text-[13px] text-muted">Chime + notification for time-specific calendar items and meetings. Clearhead has no server, so alarms only fire while the app is open (a browser tab or the installed app). Phones may pause background tabs.</p>
        </Card>
      </Section>

      <Section title="Tag anything → In-basket">
        <Card className="p-4 space-y-3 text-sm">
          <p className="flex gap-2"><Share2 size={16} className="mt-0.5 shrink-0 text-ink" /><span><b>On your phone:</b> install Clearhead to your home screen (browser menu → “Add to Home screen” / “Install app”). It then appears in the system <i>Share</i> sheet — share any page, note or photo caption straight into your in-basket. Share-sheet support depends on the browser and platform (Android Chrome supports it; iOS Safari currently may not).</span></p>
          <p className="flex gap-2"><Bookmark size={16} className="mt-0.5 shrink-0 text-ink" /><span><b>On your computer:</b> drag this button to your bookmarks bar, then click it on any web page to file it in your in-basket: <Bookmarklet /></span></p>
        </Card>
      </Section>

      <Section title="Contexts" count={data.contexts.length}>
        <Card className="divide-y divide-line">
          {data.contexts.map((c, i) => (
            <div key={c.id} className="flex items-center gap-2 px-3 py-2">
              <input defaultValue={c.emoji} onBlur={(e) => s.patch('contexts', c.id, { emoji: e.target.value || '📍' })} className="h-9 w-11 rounded-lg bg-surface-2 text-center outline-none" aria-label="Emoji" />
              <input defaultValue={c.name} onBlur={(e) => e.target.value.trim() && s.patch('contexts', c.id, { name: e.target.value.trim() })} className="h-9 flex-1 rounded-lg bg-transparent px-2 text-sm outline-none focus:bg-surface-2" aria-label="Context name" />
              <IconButton label="Move up" disabled={i === 0} onClick={() => { const arr = [...data.contexts]; [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; useStore.setState({ contexts: arr }) }}>↑</IconButton>
              <IconButton label="Delete context" onClick={() => s.remove('contexts', c.id, c.name)}><Trash2 size={15} /></IconButton>
            </div>
          ))}
          <div className="flex items-center gap-2 px-3 py-2">
            <input value={ctx.emoji} onChange={(e) => setCtx((x) => ({ ...x, emoji: e.target.value }))} className="h-9 w-11 rounded-lg bg-surface-2 text-center outline-none" aria-label="New emoji" />
            <input value={ctx.name} onChange={(e) => setCtx((x) => ({ ...x, name: e.target.value }))} onKeyDown={(e) => { if (e.key === 'Enter' && ctx.name.trim()) { s.add('contexts', { id: uid(), name: ctx.name.trim(), emoji: ctx.emoji || '📍' }); setCtx({ name: '', emoji: '📍' }) } }} placeholder="+ New context (e.g. @Car, @Studio)" className="h-9 flex-1 rounded-lg bg-transparent px-2 text-sm outline-none placeholder:text-muted/70" />
          </div>
        </Card>
      </Section>

      <Section title="Rules" count={data.rules.length}>
        <p className="-mt-1 mb-2 px-1 text-[13px] text-muted">Rules-based customization: when a dated action matching a keyword is created, automatically schedule a related action. e.g. every <b>flight</b> → “Request seat upgrade” 3 days before.</p>
        <Card className="divide-y divide-line">
          {data.rules.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-2 px-3 py-2.5 text-sm">
              <input type="checkbox" checked={r.enabled} onChange={(e) => s.patch('rules', r.id, { enabled: e.target.checked })} className="size-4 accent-[var(--ink)]" aria-label="Enabled" />
              <Repeat size={14} className="text-green" />
              <span>When “<b>{r.match}</b>” is scheduled → <b>{r.createTitle}</b> {Math.abs(r.offsetDays)} day{Math.abs(r.offsetDays) === 1 ? '' : 's'} {r.offsetDays < 0 ? 'before' : 'after'}</span>
              <IconButton label="Delete rule" className="ml-auto" onClick={() => s.remove('rules', r.id, r.match)}><Trash2 size={15} /></IconButton>
            </div>
          ))}
          <div className="grid gap-2 p-3 sm:grid-cols-[1fr_1.4fr_6rem_8rem_auto]">
            <Input value={rule.match} onChange={(e) => setRule((x) => ({ ...x, match: e.target.value }))} placeholder="Keyword (flight)" />
            <Input value={rule.createTitle} onChange={(e) => setRule((x) => ({ ...x, createTitle: e.target.value }))} placeholder="Create action (Request upgrade)" />
            <Input type="number" value={rule.offsetDays} onChange={(e) => setRule((x) => ({ ...x, offsetDays: Number(e.target.value) }))} aria-label="Offset days" title="Days offset (negative = before)" />
            <Select value={rule.dateKind} onChange={(e) => setRule((x) => ({ ...x, dateKind: e.target.value as Rule['dateKind'] }))}><option value="on">On that day</option><option value="by">Due by</option><option value="startBy">Start by</option></Select>
            <Button variant="primary" disabled={!rule.match.trim() || !rule.createTitle.trim()} onClick={() => { s.newRule(rule); setRule({ match: '', createTitle: '', offsetDays: -3, dateKind: 'on' }) }}><Plus size={16} />Add</Button>
          </div>
        </Card>
      </Section>

      <Section title="Your data">
        <Card className="p-4">
          <p className="mb-1 text-sm text-muted">Everything is stored locally in this browser. Export regularly to back up or move to another device.</p>
          <p className="mb-3 text-sm">
            Last backup: <b>{data.settings.lastExportAt ? (sinceBackup ? `${sinceBackup} day${sinceBackup === 1 ? '' : 's'} ago` : 'today') : 'never'}</b>
            {persisted !== null && <span className="text-muted"> · {persisted ? 'browser storage is protected from automatic clearing' : 'this browser may clear site data it considers unused; export to be safe'}</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={exportJson}><Download size={16} />Export JSON</Button>
            <Button onClick={() => fileRef.current?.click()}><Upload size={16} />Import JSON</Button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = '' }} />
            <ConfirmButton variant="soft" confirmLabel="Replace my data with the sample?" onConfirm={() => { s.loadSample(); s.toast('Sample data loaded', true) }}><Sparkles size={16} />Load sample data</ConfirmButton>
            <ConfirmButton variant="ghost" className="text-red" confirmLabel="Delete everything? Tap again" onConfirm={() => s.resetAll()}><Trash2 size={16} />Reset everything</ConfirmButton>
          </div>
        </Card>
      </Section>

      <Section title="Keyboard">
        <Card className="grid gap-2 p-4 text-sm sm:grid-cols-2">
          {[['C', 'Capture'], ['⌘K or /', 'Find / command palette'], ['G then T', 'Today'], ['G then I', 'In-basket'], ['G then N', 'Next actions'], ['G then P', 'Projects'], ['G then W', 'Waiting for'], ['G then C', 'Calendar'], ['G then R', 'Weekly de-brief'], ['Y / N', 'Answer while processing']].map(([k, l]) => (
            <div key={k} className="flex items-center justify-between gap-2"><span className="text-muted">{l}</span><Kbd>{k}</Kbd></div>
          ))}
        </Card>
      </Section>
    </>
  )
}

/** React blocks `javascript:` hrefs, so the bookmarklet URL is set directly on the DOM node. */
function Bookmarklet() {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const app = window.location.origin + window.location.pathname
    const code = `javascript:(()=>{window.open(${JSON.stringify(app)}+'#/capture?title='+encodeURIComponent(document.title)+'&url='+encodeURIComponent(location.href),'_blank')})()`
    ref.current?.setAttribute('href', code)
  }, [])
  return <a ref={ref} onClick={(e) => e.preventDefault()} className="ml-1 inline-flex items-center gap-1 rounded-lg bg-ink px-2.5 py-1 text-[13px] font-medium text-on-ink cursor-grab">+ Clearhead</a>
}

/** Two-step button: the first click arms it for a few seconds, the second confirms. */
function ConfirmButton({ onConfirm, confirmLabel, children, ...rest }: { onConfirm: () => void; confirmLabel: string; children: React.ReactNode } & Omit<React.ComponentProps<typeof Button>, 'onClick'>) {
  const [armed, setArmed] = useState(false)
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t) }, [armed])
  return <Button {...rest} variant={armed ? 'danger' : rest.variant} onClick={() => { if (armed) { setArmed(false); onConfirm() } else setArmed(true) }}>{armed ? confirmLabel : children}</Button>
}
