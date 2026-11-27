import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, CornerDownLeft, FileText, FolderKanban, Hourglass, Inbox, ListChecks, Plus, Search, Sparkles, StickyNote, Users, CalendarDays, Compass, BookOpen, Presentation, MessageSquare } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { useUI, ui } from '../lib/ui'
import { find, type Hit, type HitKind } from '../lib/selectors'
import { go } from '../lib/router'
import { NAV } from './Shell'
import { Kbd, cx } from './ui'
import { relDate } from '../lib/dates'

const KIND_ICON: Record<HitKind, typeof Inbox> = {
  inbox: Inbox, action: ListChecks, project: FolderKanban, waiting: Hourglass, someday: Sparkles, person: Users,
  meeting: Presentation, list: BookOpen, area: Compass, tickler: CalendarDays, comm: MessageSquare, note: StickyNote,
}

interface Row { key: string; label: string; sub?: string; icon: typeof Inbox; run: () => void; hint?: string }

export function CommandPalette() {
  const open = useUI((s) => s.paletteOpen)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const data = useStore()
  const close = () => { ui().set({ paletteOpen: false }); setQ(''); setI(0) }

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 30) }, [open])

  const rows: Row[] = useMemo(() => {
    if (!open) return []
    const out: Row[] = []
    const ql = q.trim().toLowerCase()
    if (q.trim()) {
      out.push({ key: 'capture', label: `Capture “${q.trim()}”`, sub: 'Add to In-basket', icon: Plus, hint: 'In', run: () => { store().capture(q.trim()); store().toast('Captured to In') } })
    }
    NAV.flatMap((g) => g.items).filter((n) => !ql || n.label.toLowerCase().includes(ql)).forEach((n) =>
      out.push({ key: 'nav' + n.href, label: n.label, sub: 'Go to', icon: n.icon, run: () => go(n.href), hint: 'Jump' }),
    )
    if (ql) {
      const hits: Hit[] = find(data, { q, includeDone: true }).slice(0, 30)
      hits.forEach((h) => out.push({
        key: h.kind + h.id, label: h.title, sub: [h.sub, h.date && relDate(h.date)].filter(Boolean).join(' · '), icon: KIND_ICON[h.kind] ?? FileText,
        hint: h.kind, run: () => {
          if (h.kind === 'action') ui().set({ editActionId: h.id })
          else go(h.href.slice(1))
        },
      }))
      out.push({ key: 'find', label: `Advanced find for “${q.trim()}”`, sub: 'Filter by person, project, area, dates', icon: Search, run: () => { ui().set({ findQuery: q.trim() }); go('/find') } })
    }
    return out
  }, [open, q, data])

  if (!open) return null
  const pick = (r: Row) => { close(); r.run() }

  return (
    <div className="fixed inset-0 z-[55] flex items-start justify-center px-3 pt-[10vh] no-print" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] anim-fade" onClick={close} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl anim-rise">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setI(0) }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              else if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(x + 1, rows.length - 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(x - 1, 0)) }
              else if (e.key === 'Enter' && rows[i]) { e.preventDefault(); pick(rows[i]) }
            }}
            placeholder="Search everything, jump anywhere, or capture…"
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
          />
          <Kbd>esc</Kbd>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto scroll-thin p-2">
          {rows.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">Nothing matches.</li>}
          {rows.map((r, idx) => (
            <li key={r.key}>
              <button
                onMouseEnter={() => setI(idx)}
                onClick={() => pick(r)}
                className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition', idx === i ? 'bg-ink-soft' : '')}
              >
                <r.icon size={17} className={idx === i ? 'text-ink' : 'text-muted'} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{r.label}</span>
                  {r.sub && <span className="block truncate text-xs text-muted">{r.sub}</span>}
                </span>
                {idx === i ? <CornerDownLeft size={14} className="text-ink" /> : r.hint && <span className="text-[11px] uppercase tracking-wide text-muted/70">{r.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3 border-t border-line px-4 py-2 text-[11px] text-muted">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
          <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
          <span className="ml-auto hidden sm:flex items-center gap-1">Shortcuts: <Kbd>C</Kbd> capture <Kbd>G</Kbd><ArrowRight size={10} /><Kbd>N</Kbd> next</span>
        </div>
      </div>
    </div>
  )
}
