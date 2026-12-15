import { useEffect, useState } from 'react'
import { Plus, Waves } from 'lucide-react'
import { CARDS } from '../lib/cards'
import { ui } from '../lib/ui'
import { Button, Hand, cx } from './ui'

// Share-target and capture links are for getting something in fast, so they skip the splash.
const capturing = () => !!window.location.search || /^#\/?capture/.test(window.location.hash)

/** Launch screen: the name and one random principle. Stays until a tap, swipe or key. */
export function Splash() {
  const [c] = useState(() => CARDS[Math.floor(Math.random() * CARDS.length)])
  const [phase, setPhase] = useState<'in' | 'out' | 'gone'>(() => (capturing() ? 'gone' : 'in'))
  useEffect(() => {
    if (phase === 'gone') return
    if (phase === 'out') {
      const t = setTimeout(() => setPhase('gone'), 300)
      return () => clearTimeout(t)
    }
    // Keyboard users have no tap or swipe.
    const skip = () => setPhase('out')
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [phase])
  if (phase === 'gone') return null
  return (
    <div
      onClick={() => setPhase('out')}
      onTouchMove={() => setPhase('out')}
      className={cx('fixed inset-0 z-[100] grid place-items-center bg-bg px-6 transition-opacity duration-300 no-print', phase === 'out' && 'opacity-0')}
    >
      <div className="max-w-md text-center anim-rise">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-act text-on-act shadow-lg shadow-act/30"><Waves size={28} /></span>
        <div className="mt-4 font-display text-4xl font-bold uppercase leading-none tracking-[.04em]">Clearhead</div>
        <Hand className="text-xl">mind like water</Hand>
        <figure className="mt-10">
          <Hand tone="green" className="block text-base">{c.title}</Hand>
          <blockquote className="mt-2 text-lg leading-snug">{c.text}</blockquote>
        </figure>
        {/* Close at once rather than fading, so the capture sheet isn't seen through the splash. */}
        <Button className="mt-10" size="lg" variant="lime" onClick={(e) => { e.stopPropagation(); setPhase('gone'); ui().set({ captureOpen: true }) }}><Plus size={18} />What’s on your mind?</Button>
        <Hand className="mt-4 block text-2xl">or tap anywhere to start</Hand>
      </div>
    </div>
  )
}
