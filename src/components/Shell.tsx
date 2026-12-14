import { useEffect, useState, type ReactNode } from 'react'
import {
  BookOpen, CalendarDays, Compass, FolderKanban, GitBranch, Hourglass, Inbox, LayoutDashboard, ListChecks, MessageSquare,
  Lightbulb, MoreHorizontal, Mountain, Target, Plus, ScrollText, RefreshCw, Search, Settings, Sparkles, Users, Waves, Presentation, Workflow,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { useUI, ui } from '../lib/ui'
import { go, useRoute } from '../lib/router'
import { available, overdueWaiting, projectsWithoutNext } from '../lib/selectors'
import { previewBranch } from '../lib/preview'
import { Hand, Kbd, Sheet, cx } from './ui'

export interface NavItem { href: string; label: string; icon: typeof Inbox; match: string; count?: (s: ReturnType<typeof useStore.getState>) => number; tone?: 'ink' | 'red' }

/** Stage colours follow the poster: lime = inputs, teal = defining work, orange = predefined work. */
export const STAGE_TONE: Record<string, string> = { Engage: 'bg-act', 'Capture & clarify': 'bg-lime', Organize: 'bg-act', Connect: 'bg-ink', Reflect: 'bg-ink' }

export const NAV: { stage: string; items: NavItem[] }[] = [
  { stage: 'Engage', items: [
    { href: '/', label: 'Today', icon: LayoutDashboard, match: '' },
    { href: '/engage', label: 'What now?', icon: Compass, match: 'engage' },
    { href: '/next', label: 'Next Actions', icon: ListChecks, match: 'next', count: (s) => available(s).length },
    { href: '/calendar', label: 'Calendar', icon: CalendarDays, match: 'calendar' },
  ] },
  { stage: 'Capture & clarify', items: [
    { href: '/in', label: 'In-basket', icon: Inbox, match: 'in', count: (s) => s.inbox.length, tone: 'red' },
    { href: '/process', label: 'Process', icon: Workflow, match: 'process' },
  ] },
  { stage: 'Organize', items: [
    { href: '/projects', label: 'Projects', icon: FolderKanban, match: 'projects', count: (s) => projectsWithoutNext(s).length, tone: 'red' },
    { href: '/waiting', label: 'Waiting For', icon: Hourglass, match: 'waiting', count: (s) => overdueWaiting(s).length, tone: 'red' },
    { href: '/someday', label: 'Someday / Maybe', icon: Sparkles, match: 'someday' },
    { href: '/reference', label: 'Reference & Checklists', icon: BookOpen, match: 'reference' },
  ] },
  { stage: 'Connect', items: [
    { href: '/people', label: 'People', icon: Users, match: 'people' },
    { href: '/meetings', label: 'Meetings', icon: Presentation, match: 'meetings' },
    { href: '/communicate', label: 'Communicate', icon: MessageSquare, match: 'communicate', count: (s) => s.comms.filter((c) => !c.sentAt).length },
  ] },
  { stage: 'Reflect', items: [
    { href: '/review', label: 'Weekly De-brief', icon: RefreshCw, match: 'review' },
    { href: '/horizons', label: 'Horizons of Focus', icon: Mountain, match: 'horizons' },
    { href: '/areas', label: 'Areas of Focus', icon: Target, match: 'areas' },
    { href: '/commitments', label: 'Commitments', icon: ScrollText, match: 'commitments' },
    { href: '/coaching', label: 'Coaching', icon: Lightbulb, match: 'coaching' },
    { href: '/find', label: 'Find', icon: Search, match: 'find' },
  ] },
]

function useCount(item: NavItem) {
  return useStore((s) => (item.count ? item.count(s) : 0))
}

function NavLink({ item, active, onClick }: { item: NavItem; active: boolean; onClick?: () => void }) {
  const n = useCount(item)
  return (
    <a
      href={`#${item.href}`}
      onClick={onClick}
      className={cx(
        'group flex items-center gap-3 rounded-xl px-3 h-8 text-[13.5px] font-medium transition',
        active ? 'bg-surface text-fg shadow-card border border-line' : 'text-muted hover:text-fg hover:bg-surface/60 border border-transparent',
      )}
    >
      <item.icon size={17} className={active ? 'text-ink' : ''} />
      <span className="flex-1 truncate">{item.label}</span>
      {n > 0 && (
        <span className={cx('min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold leading-5', item.tone === 'red' ? 'bg-red-soft text-red' : 'bg-surface-2 text-muted')}>{n}</span>
      )}
    </a>
  )
}

function Brand() {
  return (
    <a href="#/" className="flex items-center gap-2.5 px-2">
      <span className="grid place-items-center size-8 rounded-full bg-act text-on-act shadow-sm shadow-act/30"><Waves size={18} /></span>
      <span className="leading-none">
        <span className="block font-display text-[19px] font-bold uppercase tracking-[.04em] leading-none">Clearhead</span>
        <Hand className="text-[11px]">mind like water</Hand>
      </span>
    </a>
  )
}

function Sidebar({ section }: { section: string }) {
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col gap-3 border-r border-line bg-bg/80 backdrop-blur-xl px-3 py-5 no-print">
      <Brand />
      <button onClick={() => ui().set({ captureOpen: true })} className="mx-1 flex items-center gap-2 rounded-xl bg-lime px-3 h-10 text-sm font-medium text-on-lime shadow-md shadow-lime/40 transition hover:brightness-110 active:scale-[.98]">
        <Plus size={18} />Capture
        <span className="ml-auto text-[11px] opacity-70">C</span>
      </button>
      <button onClick={() => ui().set({ paletteOpen: true })} className="mx-1 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 h-9 text-[13px] text-muted transition hover:text-fg">
        <Search size={15} />Find anything…<span className="ml-auto"><Kbd>⌘K</Kbd></span>
      </button>
      <nav className="flex-1 overflow-y-auto scroll-thin -mx-1 px-1 space-y-3">
        {NAV.map((g) => (
          <div key={g.stage}>
            <div className="flex items-center gap-2 px-3 pb-1 font-display text-[12px] font-semibold uppercase tracking-[.12em] text-muted"><span className={cx('size-2 rounded-full', STAGE_TONE[g.stage])} />{g.stage}</div>
            <div className="space-y-0.5">{g.items.map((it) => <NavLink key={it.href} item={it} active={section === it.match} />)}</div>
          </div>
        ))}
      </nav>
      <a href="#/preferences" className={cx('flex items-center gap-3 rounded-xl px-3 h-9 text-[13.5px] font-medium', section === 'preferences' ? 'bg-surface text-fg shadow-card' : 'text-muted hover:text-fg')}>
        <Settings size={17} />Settings
      </a>
    </aside>
  )
}

function TabBar({ section, onMore }: { section: string; onMore: () => void }) {
  const inCount = useStore((s) => s.inbox.length)
  const tab = (href: string, match: string, Icon: typeof Inbox, label: string, badge?: number) => (
    <a href={`#${href}`} className={cx('relative flex flex-1 flex-col items-center justify-center gap-0.5 h-full text-[10.5px] font-medium transition', section === match ? 'text-ink' : 'text-muted')}>
      <Icon size={22} strokeWidth={section === match ? 2.3 : 1.8} />
      {label}
      {!!badge && <span className="absolute top-1.5 left-1/2 ml-1.5 min-w-4 rounded-full bg-red px-1 text-[10px] leading-4 text-on-ink text-center">{badge}</span>}
    </a>
  )
  return (
    <nav className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/85 backdrop-blur-xl pb-safe no-print">
      <div className="mx-auto flex h-16 max-w-xl items-stretch px-2">
        {tab('/', '', LayoutDashboard, 'Today')}
        {tab('/in', 'in', Inbox, 'In', inCount)}
        <div className="flex flex-1 items-center justify-center">
          <button aria-label="Capture" onClick={() => ui().set({ captureOpen: true })} className="grid place-items-center size-13 -mt-6 rounded-full bg-lime text-on-lime shadow-lg shadow-lime/50 ring-4 ring-bg active:scale-95 transition">
            <Plus size={26} />
          </button>
        </div>
        {tab('/next', 'next', ListChecks, 'Next')}
        <button onClick={onMore} className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium text-muted">
          <MoreHorizontal size={22} />More
        </button>
      </div>
    </nav>
  )
}

function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Everything">
      <div className="space-y-4">
        {NAV.map((g) => (
          <div key={g.stage}>
            <Hand className="text-lg">{g.stage}</Hand>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {g.items.map((it) => <MoreTile key={it.href} item={it} onClose={onClose} />)}
            </div>
          </div>
        ))}
        <div className="grid grid-cols-3 gap-2">
          <MoreTile item={{ href: '/preferences', label: 'Settings', icon: Settings, match: 'preferences' }} onClose={onClose} />
        </div>
      </div>
    </Sheet>
  )
}

function MoreTile({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const n = useCount(item)
  return (
    <a href={`#${item.href}`} onClick={onClose} className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface p-3 text-center text-[12px] font-medium active:scale-95 transition">
      <item.icon size={22} className="text-ink" />
      <span className="leading-tight">{item.label}</span>
      {n > 0 && <span className={cx('absolute top-1.5 right-1.5 min-w-5 rounded-full px-1 text-[10.5px] leading-5', item.tone === 'red' ? 'bg-red-soft text-red' : 'bg-surface-2 text-muted')}>{n}</span>}
    </a>
  )
}

/** On every page of a branch preview, which keeps its data apart from the live app's (see lib/preview.ts). */
function PreviewBanner() {
  return (
    <div role="note" className="mb-4 flex items-start gap-3 rounded-2xl border border-dashed border-ink/40 bg-ink-soft/50 px-4 py-2.5 text-[13px] no-print">
      <GitBranch size={16} className="mt-0.5 shrink-0 text-ink" />
      <span><b>Preview of <code className="wrap-anywhere">{previewBranch}</code>.</b> Its data is separate from your live Clearhead. To try it with your own, export JSON from the live app and import it here under Settings → Your data.</span>
    </div>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const [section] = useRoute()
  const [more, setMore] = useState(false)
  useEffect(() => { window.scrollTo({ top: 0 }) }, [section])

  // Global shortcuts: C capture · / or ⌘K find · G then letter to jump
  useEffect(() => {
    let g = false
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ui().set({ paletteOpen: true }); return }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      const open = useUI.getState()
      if (open.captureOpen || open.paletteOpen || open.editActionId || open.compose) return
      if (g) {
        g = false
        const map: Record<string, string> = { t: '/', i: '/in', n: '/next', p: '/projects', w: '/waiting', c: '/calendar', r: '/review', s: '/someday', m: '/meetings', f: '/find' }
        if (map[e.key]) { e.preventDefault(); go(map[e.key]) }
        return
      }
      if (e.key === 'c') { e.preventDefault(); ui().set({ captureOpen: true }) }
      else if (e.key === '/') { e.preventDefault(); ui().set({ paletteOpen: true }) }
      else if (e.key === 'g') { g = true; setTimeout(() => (g = false), 1200) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh">
      <Sidebar section={section ?? ''} />
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-bg/80 px-4 h-14 backdrop-blur-xl pt-safe no-print">
        <Brand />
        <button aria-label="Find" onClick={() => ui().set({ paletteOpen: true })} className="grid place-items-center size-10 rounded-xl text-muted hover:text-fg"><Search size={20} /></button>
      </header>
      <main className="lg:pl-64">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10 pt-5 lg:pt-10 pb-32 lg:pb-16 print-full">
          {previewBranch && <PreviewBanner />}
          {children}
        </div>
      </main>
      <TabBar section={section ?? ''} onMore={() => setMore(true)} />
      <MoreSheet open={more} onClose={() => setMore(false)} />
    </div>
  )
}
