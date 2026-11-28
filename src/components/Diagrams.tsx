import type { ReactNode } from 'react'
import { ArrowDown, Archive, Clock, FileText, FolderKanban, Lightbulb, ListChecks, Mail, MessageSquare, Phone, Sparkles, Trash2, Users } from 'lucide-react'
import { cx } from './ui'

/*
  Diagrams in the visual language of the GTD workflow poster — drawn from scratch for this app.
  Colours carry meaning: orange = predefined work (doing), teal = defining work, lime = inputs /
  not actionable. All are decorative-plus-status: they show where you are, and their text is real.
*/

// ---------------------------------------------------------------------------
// Processing map — "what is it? → actionable? → yes/no" with the two arcs of outcomes.
// ---------------------------------------------------------------------------
export type MapNode = 'actionable' | 'no' | 'trash' | 'incubate' | 'reference' | 'yes' | 'projects' | 'next' | 'doit' | 'delegate' | 'defer'

const W = 320
const H = 300
const NODES: { key: MapNode; x: number; y: number; label: string; icon: typeof Clock; side: 'act' | 'lime' }[] = [
  { key: 'projects', x: 48, y: 128, label: 'Projects', icon: FolderKanban, side: 'act' },
  { key: 'defer', x: 70, y: 200, label: 'Defer it', icon: ListChecks, side: 'act' },
  { key: 'delegate', x: 124, y: 246, label: 'Delegate', icon: Users, side: 'act' },
  { key: 'doit', x: 196, y: 252, label: 'Do it', icon: Clock, side: 'act' },
  { key: 'trash', x: 274, y: 128, label: 'Trash', icon: Trash2, side: 'lime' },
  { key: 'incubate', x: 268, y: 196, label: 'Incubate', icon: Sparkles, side: 'lime' },
  { key: 'reference', x: 236, y: 244, label: 'Reference', icon: Archive, side: 'lime' },
]

export function ProcessMap({ active, visited }: { active: MapNode; visited: MapNode[] }) {
  const on = (k: MapNode) => k === active
  const seen = (k: MapNode) => visited.includes(k) || on(k)
  const pct = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` })
  const yesPath = seen('yes') || ['projects', 'next', 'doit', 'delegate', 'defer'].includes(active)
  const noPath = seen('no') || ['trash', 'incubate', 'reference'].includes(active)
  return (
    <div className="relative w-full select-none" style={{ aspectRatio: `${W} / ${H}` }} aria-label="Processing map" role="img">
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden>
        {/* defining-work bowl */}
        <path d={`M 40 70 A 120 120 0 0 0 280 70 Z`} fill="var(--ink)" opacity="0.10" />
        <text x="58" y="88" fill="var(--ink)" fontSize="9" fontWeight="700" letterSpacing="1.4" fontFamily="var(--font-display)">DEFINING WORK</text>
        {/* stems */}
        <line x1="160" y1="30" x2="160" y2="56" stroke="var(--ink)" strokeWidth="2" />
        <line x1="160" y1="78" x2="140" y2="104" stroke={yesPath ? 'var(--act)' : 'var(--line)'} strokeWidth="3" />
        <line x1="160" y1="78" x2="182" y2="104" stroke={noPath ? 'var(--green)' : 'var(--line)'} strokeWidth="3" />
        {/* the two arcs */}
        <path d="M 132 118 C 70 104, 40 112, 48 128 S 50 190, 70 200 S 100 246, 124 246 S 170 262, 196 252" fill="none" stroke="var(--act)" strokeWidth={yesPath ? 10 : 6} strokeLinecap="round" opacity={yesPath ? 0.95 : 0.25} />
        <path d="M 190 118 C 250 104, 280 112, 274 128 S 280 180, 268 196 S 256 238, 236 244" fill="none" stroke="var(--lime)" strokeWidth={noPath ? 10 : 6} strokeLinecap="round" opacity={noPath ? 1 : 0.35} />
        <line x1="160" y1="150" x2="160" y2="178" stroke={seen('next') ? 'var(--act)' : 'var(--line)'} strokeWidth="2" strokeDasharray="3 3" />
        <text x="88" y="286" fill="var(--act)" fontSize="9" fontWeight="700" letterSpacing="1.4" fontFamily="var(--font-display)" opacity={yesPath ? 1 : 0.5}>PREDEFINED WORK</text>
      </svg>

      {/* label boxes */}
      <Box style={pct(160, 20)} active={false} tone="teal">What is it?</Box>
      <Box style={pct(160, 67)} active={on('actionable')} tone="teal">Is it actionable?</Box>
      <Box style={pct(160, 140)} active={on('yes')} tone="teal" muted={!seen('yes') && !on('yes')}>Desired outcome?</Box>
      <Box style={pct(160, 188)} active={on('next')} tone="teal" muted={!seen('next')}>Next action?</Box>
      <Bubble style={pct(140, 108)} active={on('yes')} lit={yesPath} tone="act">Yes</Bubble>
      <Bubble style={pct(184, 108)} active={on('no')} lit={noPath} tone="lime">No</Bubble>

      {NODES.map((n) => {
        const Icon = n.icon
        const isOn = on(n.key)
        const lit = seen(n.key)
        return (
          <div key={n.key} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={pct(n.x, n.y)}>
            <span className={cx(
              'grid size-9 place-items-center rounded-full border-2 transition-all duration-300',
              n.side === 'act'
                ? lit ? 'border-act bg-act text-on-act' : 'border-act/40 bg-surface text-act/70'
                : lit ? 'border-lime bg-lime text-on-lime' : 'border-lime/60 bg-surface text-green/70',
              isOn && 'scale-125 shadow-lg ring-4 ring-bg',
            )}>
              <Icon size={16} />
            </span>
            <span className={cx('mt-1 whitespace-nowrap font-display text-[10.5px] font-semibold uppercase tracking-[.08em]', isOn ? 'text-fg' : 'text-muted')}>{n.label}</span>
          </div>
        )
      })}
      <span className="absolute -translate-x-1/2 whitespace-nowrap text-[9.5px] italic text-muted" style={pct(196, 286)}>if &lt; 2 minutes</span>
    </div>
  )
}

function Box({ children, style, active, tone, muted }: { children: ReactNode; style: React.CSSProperties; active: boolean; tone: 'teal'; muted?: boolean }) {
  void tone
  return (
    <span className={cx(
      'absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[3px] px-2 py-1 font-display text-[10.5px] font-semibold uppercase tracking-[.08em] transition',
      active ? 'bg-ink text-on-ink shadow-md' : muted ? 'bg-ink/15 text-ink/60' : 'bg-ink/80 text-on-ink',
    )} style={style}>{children}</span>
  )
}

function Bubble({ children, style, active, lit, tone }: { children: ReactNode; style: React.CSSProperties; active: boolean; lit: boolean; tone: 'act' | 'lime' }) {
  return (
    <span className={cx(
      'absolute grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-display text-[13px] font-bold uppercase transition-all',
      tone === 'act' ? (lit ? 'bg-act text-on-act' : 'bg-act/20 text-act') : (lit ? 'bg-lime text-on-lime' : 'bg-lime/30 text-green'),
      active && 'scale-110 ring-4 ring-bg shadow-lg',
    )} style={style}>{children}</span>
  )
}

// ---------------------------------------------------------------------------
// Limiting criteria — the funnel: context → time available → energy, then priority.
// ---------------------------------------------------------------------------
export function CriteriaFunnel({ total, steps }: { total: number; steps: { label: string; q: string; count: number }[] }) {
  return (
    <div className="flex flex-col items-center gap-1" aria-label="Limiting criteria funnel">
      <div className="font-display text-[12px] font-semibold uppercase tracking-[.1em] text-muted">All available · <span className="tabular-nums text-fg">{total}</span></div>
      {steps.map((s, i) => (
        <div key={s.label} className="flex w-full flex-col items-center">
          <div className="flex gap-1 text-act" aria-hidden>{Array.from({ length: Math.max(1, 5 - i) }).map((_, k) => <ArrowDown key={k} size={12} strokeWidth={3} />)}</div>
          <div className="flex items-center justify-between gap-2 rounded-[4px] border border-line bg-surface-2 px-3 py-1.5 shadow-sm" style={{ width: `${100 - i * 16}%` }}>
            <span className="font-display text-[13px] font-semibold uppercase tracking-[.08em]">{s.label}</span>
            <span className="rounded-full bg-surface px-2 text-[12px] font-semibold tabular-nums">{s.count}</span>
          </div>
          <span className="mt-0.5 text-[10.5px] text-muted">{s.q}</span>
        </div>
      ))}
      <ArrowDown size={18} strokeWidth={3} className="mt-1 text-act" aria-hidden />
      <div className="rounded-full bg-act px-3 py-1 font-display text-[12px] font-bold uppercase tracking-[.1em] text-on-act">Then priority</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Horizons fan — concentric bands from the ground (actions) out to purpose.
// ---------------------------------------------------------------------------
export const HORIZON_BANDS = [
  { id: 'h-ground', label: 'Ground', sub: 'Calendar & actions' },
  { id: 'h-1', label: 'H1', sub: 'Projects' },
  { id: 'h-2', label: 'H2', sub: 'Areas of focus' },
  { id: 'h-3', label: 'H3', sub: 'Goals' },
  { id: 'h-4', label: 'H4', sub: 'Vision' },
  { id: 'h-5', label: 'H5', sub: 'Purpose' },
]

function arcBand(cx: number, cy: number, r0: number, r1: number): string {
  // upper half-annulus from left to right
  return `M ${cx - r1} ${cy} A ${r1} ${r1} 0 0 1 ${cx + r1} ${cy} L ${cx + r0} ${cy} A ${r0} ${r0} 0 0 0 ${cx - r0} ${cy} Z`
}

export function HorizonsFan({ onPick }: { onPick: (id: string) => void }) {
  const cx = 200, cy = 196, step = 29, r0 = 22
  const fills = ['var(--act)', 'var(--act)', 'var(--ink)', 'var(--ink)', 'var(--lime)', 'var(--lime)']
  const ops = [1, 0.62, 0.85, 0.55, 1, 0.62]
  const ink = (i: number) => (i < 2 ? 'var(--on-act)' : i < 4 ? 'var(--on-ink)' : 'var(--on-lime)')
  const at = (r: number, deg: number) => ({ x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy - r * Math.sin((deg * Math.PI) / 180) })
  return (
    <svg viewBox="0 0 400 204" className="w-full max-w-md" role="group" aria-label="Horizons of Focus — choose a level">
      {HORIZON_BANDS.map((b, i) => {
        const rm = r0 + i * step + step / 2
        const a = at(rm, 162)
        const z = at(rm, 90)
        return (
          <g key={b.id} onClick={() => onPick(b.id)} className="cursor-pointer" role="button" tabIndex={0} aria-label={`${b.label}: ${b.sub}`} onKeyDown={(e) => e.key === 'Enter' && onPick(b.id)}>
            <path d={arcBand(cx, cy, r0 + i * step, r0 + (i + 1) * step - 2)} fill={fills[i]} opacity={ops[i]} className="transition-opacity hover:opacity-100" />
            <text x={a.x} y={a.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={ink(i)} fontFamily="var(--font-display)" style={{ pointerEvents: 'none' }}>{b.label === 'Ground' ? 'G' : b.label}</text>
            {i > 0 && <text x={z.x} y={z.y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="0.8" fill={ink(i)} fontFamily="var(--font-display)" style={{ pointerEvents: 'none' }}>{b.sub.toUpperCase()}</text>}
          </g>
        )
      })}
      <text x={cx} y={cy - 8} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--on-act)" fontFamily="var(--font-display)" letterSpacing="0.6" style={{ pointerEvents: 'none' }}>ACTIONS</text>
    </svg>
  )
}

// ---------------------------------------------------------------------------
// "Life's random inputs" — a small skyline strip for the in-basket.
// ---------------------------------------------------------------------------
export function InputsSkyline() {
  // deterministic pseudo-random buildings
  let seed = 7
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  const G = 54 // ground line
  const blds: { x: number; w: number; h: number; c: string }[] = []
  for (let x = 0; x < 640;) {
    const w = 14 + Math.floor(rnd() * 26)
    const h = 12 + Math.floor(rnd() * 38)
    blds.push({ x, w, h, c: ['var(--ink)', 'var(--lime)', 'var(--muted)', 'var(--act)', 'var(--green)'][Math.floor(rnd() * 5)] })
    x += w + 2 + Math.floor(rnd() * 5)
  }
  const bubbles = [{ x: 70, icon: Mail }, { x: 190, icon: Phone }, { x: 320, icon: Lightbulb }, { x: 450, icon: FileText }, { x: 570, icon: MessageSquare }]
  const BY = 80 // bubble centre
  return (
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-line bg-surface" aria-hidden>
      <svg viewBox="0 0 640 130" className="block h-auto w-full">
        {blds.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={G - b.h} width={b.w} height={b.h} fill={b.c} opacity="0.32" />
            {Array.from({ length: Math.floor(b.h / 8) }).map((_, k) => <rect key={k} x={b.x + 3} y={G - b.h + 3 + k * 8} width={b.w - 6} height="2" fill="var(--surface)" opacity="0.75" />)}
          </g>
        ))}
        <rect x="0" y={G} width="640" height="7" fill="var(--lime)" />
        {bubbles.map((b, i) => <line key={'s' + i} x1={b.x} y1={G + 7} x2={b.x} y2={BY - 11} stroke="var(--green)" strokeWidth="1.5" />)}
        {bubbles.map((b, i) => <path key={i} d={`M ${b.x} ${BY + 11} C ${b.x} ${BY + 26}, ${320 + (b.x - 320) * 0.35} ${BY + 22}, 320 ${BY + 34}`} stroke="var(--green)" strokeWidth="1.5" fill="none" opacity="0.8" />)}
      </svg>
      {bubbles.map((b, i) => {
        const Icon = b.icon
        return (
          <span key={i} className="absolute grid size-[22px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-fg/70 bg-surface text-fg sm:size-8" style={{ left: `${(b.x / 640) * 100}%`, top: `${(BY / 130) * 100}%` }}>
            <Icon className="size-3 sm:size-3.5" />
          </span>
        )
      })}
      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-surface px-2 font-display text-[11px] font-bold uppercase tracking-[.14em] text-green sm:bottom-2 sm:text-[13px]">Life’s random inputs → “stuff”</span>
    </div>
  )
}
