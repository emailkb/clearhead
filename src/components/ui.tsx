import { useEffect, useRef, type ButtonHTMLAttributes, type ComponentProps, type ReactNode, type SelectHTMLAttributes } from 'react'
import { Check, X } from 'lucide-react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'green' | 'soft' | 'lime' | 'teal'
const variants: Record<Variant, string> = {
  primary: 'bg-act text-on-act hover:brightness-110 shadow-sm shadow-act/25',
  secondary: 'bg-surface text-fg border border-line hover:bg-surface-2',
  ghost: 'text-fg hover:bg-surface-2',
  danger: 'bg-red text-on-ink hover:brightness-110',
  green: 'bg-green text-on-green hover:brightness-110',
  lime: 'bg-lime text-on-lime hover:brightness-105',
  teal: 'bg-ink text-on-ink hover:brightness-110',
  soft: 'bg-ink-soft text-ink hover:brightness-95 dark:hover:brightness-125',
}

export function Button({ variant = 'secondary', size = 'md', className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'sm' ? 'h-8 px-3 text-[13px] gap-1.5' : size === 'lg' ? 'h-12 px-5 text-[15px] gap-2' : 'h-10 px-4 text-sm gap-2'
  return (
    <button
      type="button"
      className={cx('inline-flex items-center justify-center rounded-xl font-medium transition active:scale-[.97] disabled:opacity-40 disabled:pointer-events-none select-none whitespace-nowrap', s, variants[variant], className)}
      {...rest}
    >
      {children}
    </button>
  )
}

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx('inline-grid place-items-center size-9 rounded-xl text-muted hover:text-fg hover:bg-surface-2 transition active:scale-95', className)} {...rest}>
      {children}
    </button>
  )
}

export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx('card bg-surface border border-line rounded-2xl shadow-card', className)} {...rest}>
      {children}
    </div>
  )
}

type Tone = 'ink' | 'red' | 'green' | 'amber' | 'muted'
const tones: Record<Tone, string> = {
  ink: 'bg-ink-soft text-ink',
  red: 'bg-red-soft text-red',
  green: 'bg-green-soft text-green',
  amber: 'bg-amber-soft text-amber',
  muted: 'bg-surface-2 text-muted',
}
export function Chip({ tone = 'muted', className, children, onClick, active }: { tone?: Tone; className?: string; children: ReactNode; onClick?: () => void; active?: boolean }) {
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium leading-5 whitespace-nowrap',
        active === undefined ? tones[tone] : active ? 'bg-ink text-on-ink' : 'bg-surface-2 text-muted hover:text-fg',
        onClick && 'transition active:scale-95',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

/**
 * Small condensed caps label in a meaning colour (teal = defining, lime-green = inputs, red = attention),
 * like the section labels on the GTD workflow poster. Size words in className (text-lg / text-xl / text-2xl)
 * are mapped to the label scale.
 */
export function Hand({ className, children, tone = 'ink' }: { className?: string; children: ReactNode; tone?: 'ink' | 'red' | 'green' | 'act' }) {
  const c = tone === 'red' ? 'text-red' : tone === 'green' ? 'text-green' : tone === 'act' ? 'text-act' : 'text-ink'
  const sizes: Record<string, string> = { 'text-base': 'text-[11.5px]', 'text-lg': 'text-[12.5px]', 'text-xl': 'text-[13.5px]', 'text-2xl': 'text-[16px]' }
  const cls = (className ?? '').split(/\s+/).map((k) => sizes[k] ?? k).join(' ')
  const sized = /text-\[/.test(cls) ? '' : 'text-[12.5px]'
  return <span className={cx('font-display font-semibold uppercase tracking-[.09em] leading-tight', sized, c, cls)}>{children}</span>
}

export function PageHeader({ title, kicker, subtitle, actions, icon }: { title: ReactNode; kicker?: string; subtitle?: ReactNode; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3 anim-rise">
      <div className="min-w-0">
        {kicker && <Hand className="block text-xl mb-0.5">{kicker}</Hand>}
        <h1 className="flex items-center gap-2.5 font-display text-[32px] sm:text-[40px] font-bold uppercase tracking-[.01em] leading-[1.02]">
          {icon && <span className="text-ink">{icon}</span>}
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted max-w-prose">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 no-print">{actions}</div>}
    </header>
  )
}

export function Section({ title, count, right, children, className, tone }: { title: ReactNode; count?: number; right?: ReactNode; children: ReactNode; className?: string; tone?: Tone }) {
  return (
    <section className={cx('mb-6', className)}>
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <h2 className="flex items-center gap-2 font-display text-[14px] font-semibold uppercase tracking-[.1em] text-muted">
          {title}
          {count !== undefined && <Chip tone={tone ?? 'muted'}>{count}</Chip>}
        </h2>
        {right}
      </div>
      {children}
    </section>
  )
}

export function Empty({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      {note && <Hand className="block text-2xl mb-1">{note}</Hand>}
      <p className="text-sm text-muted">{title}</p>
      {children && <div className="mt-4 flex justify-center gap-2">{children}</div>}
    </div>
  )
}

/** Drop default sizing when the caller supplies its own (Tailwind can't resolve conflicting utilities by order). */
const sized = (className: string | undefined, defaults: string) =>
  defaults.split(' ').filter((d) => !new RegExp(`(^|\\s)(${d.split('-')[0]})-`).test(className ?? '')).join(' ')

const inputBase = 'rounded-xl border border-line bg-surface px-3 text-[15px] sm:text-sm text-fg placeholder:text-muted/70 outline-none transition focus:border-ink focus:ring-4 focus:ring-ink/10'

export function Input({ className, ...rest }: ComponentProps<'input'>) {
  return <input className={cx(inputBase, sized(className, 'w-full h-10'), className)} {...rest} />
}
export function Textarea({ className, ...rest }: ComponentProps<'textarea'>) {
  return <textarea className={cx(inputBase, 'w-full py-2.5 resize-y leading-relaxed', !/min-h-/.test(className ?? '') && 'min-h-24', className)} {...rest} />
}
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(inputBase, sized(className, 'w-full h-10'), 'pr-8 appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat', className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...rest}>
      {children}
    </select>
  )
}

export function Field({ label, hint, children, className }: { label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[12.5px] font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export function Segmented<T extends string>({ value, onChange, options, className, size = 'md' }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string; size?: 'sm' | 'md' }) {
  return (
    <div role="radiogroup" className={cx('inline-flex rounded-xl bg-surface-2 p-1 gap-0.5 max-w-full overflow-x-auto no-scrollbar', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-lg font-medium transition whitespace-nowrap',
            size === 'sm' ? 'px-2.5 h-7 text-xs' : 'px-3 h-8 text-[13px]',
            value === o.value ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function CheckCircle({ checked, onChange, label, color }: { checked: boolean; onChange: () => void; label: string; color?: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); onChange() }}
      className={cx(
        'grid place-items-center size-[22px] shrink-0 rounded-full border-2 transition active:scale-90',
        checked ? 'bg-green border-green text-on-green anim-pop' : 'border-line hover:border-ink',
      )}
      style={!checked && color ? { borderColor: color } : undefined}
    >
      {checked && <Check size={13} strokeWidth={3.5} />}
    </button>
  )
}

/** Bottom sheet on phones, centred dialog on larger screens. */
export function Sheet({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('input,textarea,select')?.focus(), 60)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; clearTimeout(t) }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center no-print" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] anim-fade" onClick={onClose} />
      <div ref={ref} className={cx('relative w-full max-h-[92dvh] flex flex-col bg-surface border border-line shadow-2xl rounded-t-3xl sm:rounded-3xl anim-sheet sm:anim-rise', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-line sm:hidden" />
        {title && (
          <div className="flex items-center justify-between gap-3 px-5 pt-3 sm:pt-5 pb-2">
            <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
            <IconButton label="Close" onClick={onClose}><X size={18} /></IconButton>
          </div>
        )}
        <div className="overflow-y-auto scroll-thin px-5 pb-5 pt-1">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3 pb-safe">{footer}</div>}
      </div>
    </div>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">{children}</kbd>
}

/** Text that becomes an input on click. Saves on blur / Enter. */
export function InlineEdit({ value, onSave, className, placeholder, multiline }: { value: string; onSave: (v: string) => void; className?: string; placeholder?: string; multiline?: boolean }) {
  const common = cx('w-full bg-transparent outline-none rounded-lg -mx-1.5 px-1.5 py-0.5 hover:bg-surface-2 focus:bg-surface-2 focus:ring-2 focus:ring-ink/20 transition', className)
  if (multiline)
    return <textarea key={value} defaultValue={value} placeholder={placeholder} rows={Math.max(2, value.split('\n').length)} className={cx(common, 'resize-y leading-relaxed')} onBlur={(e) => e.target.value !== value && onSave(e.target.value)} />
  return (
    <input
      key={value}
      defaultValue={value}
      placeholder={placeholder}
      className={common}
      onBlur={(e) => e.target.value.trim() && e.target.value !== value && onSave(e.target.value.trim())}
      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') { (e.target as HTMLInputElement).value = value; (e.target as HTMLInputElement).blur() } }}
    />
  )
}
