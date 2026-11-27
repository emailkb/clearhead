import { Clock, FolderKanban, Repeat, User, Zap } from 'lucide-react'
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
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => ui().set({ editActionId: a.id })}
      onKeyDown={(e) => e.key === 'Enter' && ui().set({ editActionId: a.id })}
      className={cx('group flex items-start gap-3 px-3.5 cursor-pointer transition hover:bg-surface-2/70 focus-visible:bg-surface-2 outline-none', compact ? 'py-2' : 'py-3')}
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
        </div>
      </div>
      {area && <span className="mt-1.5 size-2 rounded-full shrink-0" style={{ background: area.color }} title={area.title} />}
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
