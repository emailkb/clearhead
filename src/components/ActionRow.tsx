import { useRef, useState } from 'react'
import { Check, Clock, EyeOff, FolderKanban, Repeat, User, Users, Zap } from 'lucide-react'
import type { Action } from '../lib/types'
import { store, useStore } from '../lib/store'
import { ui } from '../lib/ui'
import { fmtTime, relDate, today } from '../lib/dates'
import { projectHasNext } from '../lib/selectors'
import { CheckCircle, Chip, cx } from './ui'

const kindLabel = { on: '', by: 'Due', startBy: 'Start', asap: '' } as const

export function completeAction(a: Action) {
  const wasOpen = !a.doneAt
  store().toggleAction(a.id)
  if (!wasOpen) return
  store().toast(`Done: ${a.title}`, true)
  // Sketch (Next Actions): when an action is done, ask "Project complete? or what's the next action?"
  if (a.projectId) {
    const s = store()
    const p = s.projects.find((x) => x.id === a.projectId)
    if (p && p.status === 'active' && !projectHasNext(s, p.id)) ui().set({ followUpProjectId: p.id })
  }
}

export function DateBadge({ a }: { a: Action }) {
  if (!a.date || a.dateKind === 'asap') return null
  const t = today()
  const late = a.date < t && !a.doneAt
  const isToday = a.date === t
  const label = `${kindLabel[a.dateKind]} ${relDate(a.date)}${a.time ? ' · ' + fmtTime(a.time) : ''}`.trim()
  return <Chip tone={late ? 'red' : isToday ? 'amber' : 'ink'}><Clock size={11} />{label}</Chip>
}

export function ActionRow({ a, showContext = true, showProject = true, compact }: { a: Action; showContext?: boolean; showProject?: boolean; compact?: boolean }) {
  const ctx = useStore((s) => s.contexts.find((c) => c.id === a.contextId))
  const project = useStore((s) => s.projects.find((p) => p.id === a.projectId))
  const area = useStore((s) => s.areas.find((x) => x.id === a.areaId))
  const people = useStore((s) => s.people)
  const names = a.personIds.map((id) => people.find((p) => p.id === id)?.name).filter(Boolean)
  const done = !!a.doneAt
  // Swipe (touch only): right → complete, left → delegate. Vertical scrolling stays native.
  const [dx, setDx] = useState(0)
  const touch = useRef<{ x: number; y: number; lock?: 'h' | 'v' } | null>(null)
  const swiped = useRef(false)
  const TH = 80
  const onTouchStart = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; swiped.current = false }
  const onTouchMove = (e: React.TouchEvent) => {
    const t = touch.current
    if (!t) return
    const mx = e.touches[0].clientX - t.x, my = e.touches[0].clientY - t.y
    if (!t.lock) t.lock = Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) ? 'h' : Math.abs(my) > 10 ? 'v' : undefined
    if (t.lock === 'h') setDx(Math.max(-130, Math.min(130, mx)))
  }
  const onTouchEnd = () => {
    if (touch.current?.lock === 'h') swiped.current = true
    if (dx > TH) completeAction(a)
    else if (dx < -TH) ui().set({ compose: { subject: a.title, personId: a.personIds[0], projectId: a.projectId, fromActionId: a.id } })
    setDx(0); touch.current = null
  }
  const open = () => { if (swiped.current) { swiped.current = false; return } ui().set({ editActionId: a.id }) }
  return (
    <div className="relative overflow-hidden">
      {dx !== 0 && (
        <div className={cx('absolute inset-0 flex items-center px-5 text-sm font-semibold', dx > 0 ? 'justify-start bg-green text-on-ink' : 'justify-end bg-amber text-on-ink')}>
          {dx > 0 ? <span className={cx('flex items-center gap-1.5 transition', dx > TH ? 'scale-110' : 'opacity-70')}><Check size={18} />{done ? 'Undo' : 'Done'}</span>
            : <span className={cx('flex items-center gap-1.5 transition', -dx > TH ? 'scale-110' : 'opacity-70')}>Delegate<Users size={18} /></span>}
        </div>
      )}
    <div
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => e.key === 'Enter' && ui().set({ editActionId: a.id })}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => { setDx(0); touch.current = null }}
      style={{ transform: dx ? `translateX(${dx}px)` : undefined, transition: dx ? 'none' : 'transform .2s ease', touchAction: 'pan-y' }}
      className={cx('group relative flex items-start gap-3 bg-surface px-3.5 cursor-pointer transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 outline-none', compact ? 'py-2' : 'py-3')}
    >
      <div className="pt-0.5">
        <CheckCircle checked={done} onChange={() => completeAction(a)} label={`Complete ${a.title}`} color={area?.color} />
      </div>
      <div className="min-w-0 flex-1">
        <div className={cx('text-[15px] sm:text-sm leading-snug', done && 'line-through text-muted')}>{a.title}</div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 empty:hidden">
          <DateBadge a={a} />
          {showContext && ctx && <Chip>{ctx.emoji} {ctx.name}</Chip>}
          {showProject && project && <Chip tone="ink"><FolderKanban size={11} />{project.title}</Chip>}
          {names.length > 0 && <Chip><User size={11} />{names.join(', ')}</Chip>}
          {a.minutes ? <Chip>{a.minutes}m</Chip> : null}
          {a.energy === 'high' && <Chip tone="amber"><Zap size={11} />High energy</Chip>}
          {a.energy === 'low' && <Chip tone="green">Low energy</Chip>}
          {a.priority && <Chip tone={a.priority === 1 ? 'red' : 'muted'}>P{a.priority}</Chip>}
          {a.ruleId && <Chip tone="green"><Repeat size={11} />rule</Chip>}
          {a.repeat && <Chip tone="green"><Repeat size={11} />every {a.repeat.n > 1 ? `${a.repeat.n} ${a.repeat.unit}s` : a.repeat.unit}</Chip>}
          {a.deferUntil && a.deferUntil > today() && <Chip><EyeOff size={11} />hidden until {relDate(a.deferUntil)}</Chip>}
        </div>
      </div>
      {area && <span className="mt-1.5 size-2 rounded-full shrink-0" style={{ background: area.color }} title={area.title} />}
    </div>
    </div>
  )
}

export function ActionList({ items, empty, ...rest }: { items: Action[]; empty?: React.ReactNode; showContext?: boolean; showProject?: boolean; compact?: boolean }) {
  if (!items.length) return <>{empty ?? null}</>
  return (
    <div className="card bg-surface border border-line rounded-2xl shadow-card divide-y divide-line overflow-hidden">
      {items.map((a) => <ActionRow key={a.id} a={a} {...rest} />)}
    </div>
  )
}
