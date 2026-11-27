import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Hourglass } from 'lucide-react'
import { useStore } from '../lib/store'
import { ui } from '../lib/ui'
import { go } from '../lib/router'
import { fmtDate, fmtTime, today } from '../lib/dates'
import { sortRows, tableRows, type TableRow, type TableSort } from '../lib/extras'
import { Card, Chip, cx } from './ui'

const COLS: { key: TableSort; label: string; className?: string }[] = [
  { key: 'entered', label: 'Entered', className: 'w-24' },
  { key: 'title', label: 'Outcome / activity', className: 'min-w-64' },
  { key: 'project', label: 'Project', className: 'min-w-40' },
  { key: 'area', label: 'Focus area', className: 'min-w-32' },
  { key: 'who', label: 'Expected by (whom)', className: 'min-w-40' },
  { key: 'due', label: 'Due', className: 'w-28' },
  { key: 'startBy', label: 'Must start by', className: 'w-28' },
  { key: 'done', label: 'Done', className: 'w-24' },
]

const short = (d?: string) => (d ? fmtDate(d) : '')

/** The grid sketch: every commitment — mine and delegated — in one sortable table. */
export function ActionTable({ includeDone, filter }: { includeDone: boolean; filter?: (r: TableRow) => boolean }) {
  const data = useStore()
  const [sort, setSort] = useState<TableSort>('due')
  const [dir, setDir] = useState<1 | -1>(1)
  const project = (id?: string) => data.projects.find((p) => p.id === id)
  const area = (id?: string) => data.areas.find((a) => a.id === id)

  const label = (r: TableRow, k: TableSort): string => {
    switch (k) {
      case 'entered': return r.entered
      case 'title': return r.title.toLowerCase()
      case 'project': return project(r.projectId)?.title.toLowerCase() ?? ''
      case 'area': return area(r.areaId)?.title.toLowerCase() ?? ''
      case 'who': return r.who?.toLowerCase() ?? ''
      case 'due': return r.due ?? ''
      case 'startBy': return r.startBy ?? ''
      case 'done': return r.done ?? ''
    }
  }
  const rows = useMemo(() => {
    const all = tableRows(data, includeDone)
    return sortRows(filter ? all.filter(filter) : all, sort, dir, label)
  }, [data, includeDone, filter, sort, dir]) // eslint-disable-line react-hooks/exhaustive-deps

  const t = today()
  const head = (c: (typeof COLS)[number]) => (
    <th key={c.key} className={cx('sticky top-0 z-10 bg-surface-2 px-3 py-2 text-left font-semibold', c.className)}>
      <button className="inline-flex items-center gap-1 whitespace-nowrap uppercase tracking-wider hover:text-fg" onClick={() => (sort === c.key ? setDir((d) => (d === 1 ? -1 : 1)) : (setSort(c.key), setDir(1)))}>
        {c.label}
        {sort === c.key && (dir === 1 ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
      </button>
    </th>
  )

  return (
    <Card className="overflow-hidden">
      <div className="max-h-[70vh] overflow-auto scroll-thin">
        <table className="w-full border-collapse text-[13px]">
          <thead className="text-[10.5px] text-muted">
            <tr>{COLS.map(head)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const p = project(r.projectId)
              const a = area(r.areaId)
              const late = !r.done && r.due && r.due < t
              return (
                <tr
                  key={r.kind + r.id}
                  onClick={() => (r.kind === 'action' ? ui().set({ editActionId: r.id }) : go('/waiting'))}
                  className={cx('cursor-pointer transition hover:bg-surface-2/60', r.done && 'text-muted')}
                >
                  <td className="px-3 py-2 tabular-nums text-muted whitespace-nowrap">{short(r.entered)}</td>
                  <td className={cx('px-3 py-2 font-medium', r.done && 'line-through')}>{r.title}</td>
                  <td className="px-3 py-2">{p && <span className="text-ink">{p.title}</span>}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{a && <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: a.color }} />{a.title}</span>}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {r.who ? <Chip tone="amber"><Hourglass size={11} />{r.who} · {short(r.delegatedOn)}</Chip> : <span className="text-muted">me</span>}
                  </td>
                  <td className={cx('px-3 py-2 tabular-nums whitespace-nowrap', late && 'font-semibold text-red')}>
                    {r.due && <>{r.dueKind === 'on' ? 'on ' : r.dueKind === 'expected' ? 'exp. ' : ''}{short(r.due)}{r.time && ` ${fmtTime(r.time)}`}</>}
                  </td>
                  <td className={cx('px-3 py-2 tabular-nums whitespace-nowrap', r.startBy && !r.done && r.startBy <= t && 'font-semibold text-amber')}>{short(r.startBy)}</td>
                  <td className="px-3 py-2 tabular-nums whitespace-nowrap text-green">{short(r.done)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-muted">Nothing to show.</p>}
      </div>
      <div className="border-t border-line px-3 py-2 text-[11.5px] text-muted">{rows.length} rows · click a header to sort · scroll sideways on small screens</div>
    </Card>
  )
}
