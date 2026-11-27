import { useState } from 'react'
import { Minus, X } from 'lucide-react'
import { store, useStore } from '../lib/store'
import { COACH_MODELS } from '../lib/coaching'
import { cx } from './ui'

/** Coaching-models sketch: "like a Post-it on screen" — a pinned guide that floats over every page. */
export function PostIt() {
  const model = useStore((s) => s.settings.postIt ?? null)
  const [min, setMin] = useState(false)
  if (!model) return null
  const m = COACH_MODELS[model]
  return (
    <aside
      aria-label={`${m.title} guide`}
      className={cx(
        'fixed right-3 z-40 w-[min(300px,calc(100vw-24px))] rotate-[0.6deg] rounded-sm bg-note text-fg shadow-xl anim-rise no-print',
        'bottom-[92px] lg:bottom-6 lg:right-6',
      )}
      style={{ backgroundImage: 'linear-gradient(transparent 27px, var(--note-line) 27px)', backgroundSize: '100% 28px', backgroundPositionY: '38px' }}
    >
      <div className="flex items-center gap-1 px-3 pt-2">
        <a href={m.href} className="flex-1 font-hand text-[22px] leading-none text-ink">{m.title}</a>
        <button aria-label={min ? 'Expand guide' : 'Minimise guide'} onClick={() => setMin((x) => !x)} className="grid size-7 place-items-center rounded-md text-muted hover:text-fg"><Minus size={15} /></button>
        <button aria-label="Unpin guide" onClick={() => store().setSettings({ postIt: null })} className="grid size-7 place-items-center rounded-md text-muted hover:text-fg"><X size={15} /></button>
      </div>
      {!min && (
        <div className="px-3 pb-3 font-hand text-[19px] leading-[28px]">
          <div className="text-muted">{m.subtitle}</div>
          <ol>
            {m.steps.map((s, i) => (
              <li key={i}>
                <span className="text-red">{i + 1}.</span> {s.q}
                {s.a && <ul className="pl-4">{s.a.map((x) => <li key={x} className="text-green">→ {x}</li>)}</ul>}
              </li>
            ))}
          </ol>
          {m.footer && <div className="text-ink">{m.footer}</div>}
        </div>
      )}
    </aside>
  )
}
