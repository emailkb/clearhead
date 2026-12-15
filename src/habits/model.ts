import type { Data, DateStr } from '../lib/types'
import { addDays, today } from '../lib/dates'
import { isOpen, projectsWithoutNext } from '../lib/selectors'

/**
 * GTD Habits module. The ten setup moves from David Allen's *Getting Things Done Workbook*, grouped
 * under the five steps as pillars, plus a self-check and daily / weekly review logs. Our own wording.
 */
export interface Habits {
  /** Move number (1–10) → the date it was done. */
  moves: Record<number, DateStr>
  /** Self-check history, oldest first: one 1–5 rating per statement. */
  checks: { at: DateStr; scores: number[] }[]
  /** Dates a daily / weekly review was finished. */
  daily: DateStr[]
  weekly: DateStr[]
}

export const emptyHabits = (): Habits => ({ moves: {}, checks: [], daily: [], weekly: [] })

export type Pillar = 'Capture' | 'Clarify' | 'Organize' | 'Reflect' | 'Engage'
export const PILLARS: Pillar[] = ['Capture', 'Clarify', 'Organize', 'Reflect', 'Engage']

export interface Move {
  n: number
  /** The card (see lib/cards) that says why this move matters. */
  why: number
  pillar: Pillar
  title: string
  how: string
  href?: string
  /** Set when the app can see the move is done; the rest are ticked by hand. */
  done?: (d: Data) => boolean
}

export const MOVES: Move[] = [
  { n: 1, why: 3, pillar: 'Capture', title: 'One in-tray for paper', how: 'One at work, one at home. Every loose note, letter and receipt lands there.' },
  { n: 2, why: 39, pillar: 'Capture', title: 'A capture tool always at hand', how: 'Pad and pen, or your phone. Here: the + button, ⌘K, or share to Clearhead.', href: '#/in' },
  // Dated when the guided mind sweep finishes (see MindSweep).
  { n: 3, why: 5, pillar: 'Capture', title: 'A full mind sweep', how: 'Write down everything that has your attention. The guided sweep is in the In-basket.', href: '#/in' },
  { n: 4, why: 26, pillar: 'Clarify', title: 'In-basket to empty', how: 'Top item first: what is it, is it actionable, what’s the next action?', href: '#/process',
    done: (d) => !d.inbox.length && d.actions.length + d.projects.length + d.waiting.length + d.someday.length > 0 },
  { n: 5, why: 32, pillar: 'Clarify', title: 'Email inbox to zero', how: 'The same questions for every email. Each one leaves: done, filed, or on a list.' },
  { n: 6, why: 23, pillar: 'Organize', title: 'Next actions, waiting for and someday lists', how: 'At least one item on each list.', href: '#/next',
    done: (d) => d.actions.some(isOpen) && d.waiting.some((w) => !w.receivedAt) && d.someday.length > 0 },
  { n: 7, why: 55, pillar: 'Organize', title: 'One projects list, a next action on each', how: 'Name each project by its outcome, then write its very next step.', href: '#/projects',
    done: (d) => d.projects.some((p) => p.status === 'active') && !projectsWithoutNext(d).length },
  { n: 8, why: 25, pillar: 'Organize', title: 'Reference folders, paper and digital', how: 'A–Z folders you can file in and find from in seconds.', href: '#/reference' },
  { n: 9, why: 7, pillar: 'Reflect', title: 'A first weekly review', how: 'Get clear, get current, get creative. Then give it a weekly slot on your calendar.', href: '#/review',
    done: (d) => d.habits.weekly.length > 0 || !!d.settings.lastReviewAt },
  { n: 10, why: 38, pillar: 'Engage', title: 'A daily review', how: 'Calendar first, a quick scan for emergencies, then your lists.', href: '#/habits-daily',
    done: (d) => d.habits.daily.length > 0 },
]

/** Moves the app can see are done but that have no date yet. Dating them latches them, so they stay done when lists change. */
export const newlyDone = (d: Data): number[] => MOVES.filter((m) => !d.habits.moves[m.n] && m.done?.(d)).map((m) => m.n)

/** Self-check statements, each tied to the move that helps most. Rated 1 (not at all) to 5 (always). */
export const SELF_CHECK: { text: string; move: number }[] = [
  { text: 'Ideas and to-dos get written down the moment they show up.', move: 2 },
  { text: 'All my next actions are on one complete list.', move: 6 },
  { text: 'I track what I’m waiting on from other people.', move: 6 },
  { text: 'My calendar holds only what must happen on that day or at that time.', move: 6 },
  { text: 'All my current projects are on a single list.', move: 7 },
  { text: 'Every project has at least one next action written down.', move: 7 },
  { text: 'My email inbox gets to zero every day or two.', move: 5 },
  { text: 'I can file and find reference material, paper or digital, quickly.', move: 8 },
  { text: 'Every place where paper lands has an in-tray.', move: 1 },
  { text: 'My in-tray gets emptied every day or two.', move: 4 },
  { text: 'When I fall behind, I know how to get back in control from my lists and calendar.', move: 10 },
  { text: 'Once a week I catch up and look over all my commitments.', move: 9 },
  { text: 'Support material for any project is in one place I trust.', move: 8 },
  { text: 'I have a clear way to choose what to work on at any moment.', move: 10 },
  { text: 'When something new lands, I can quickly weigh it against everything else.', move: 10 },
]
export const MAX_SCORE = SELF_CHECK.length * 5

export function band(score: number): string {
  const pct = score / MAX_SCORE
  return pct <= 0.4 ? 'Just starting. The moves will make the biggest difference here.'
    : pct <= 0.62 ? 'Finding your feet.'
    : pct <= 0.83 ? 'Solid habits. Keep going.'
    : 'Nearly second nature. Fine-tune.'
}

/** For each of the last `n` periods of `len` days (oldest first), whether `log` has a date in it. */
export function hits(log: DateStr[], n: number, len: number, ref: DateStr = today()): boolean[] {
  return Array.from({ length: n }, (_, i) => {
    const end = addDays(ref, -len * (n - 1 - i))
    const start = addDays(end, -(len - 1))
    return log.some((x) => x >= start && x <= end)
  })
}

const VAGUE = ['look into', 'get with', 'deal with', 'handle', 'work on', 'think about', 'check on', 'sort out', 'figure out', 'take care of']

/** A nudge when a next action starts vaguely; null when it reads like a concrete step. */
export function vagueAction(title: string): string | null {
  const t = title.trim().toLowerCase()
  const v = VAGUE.find((p) => t === p || t.startsWith(p + ' '))
  return v ? `“${v}” is vague. What would you actually do: call, email, draft, read?` : null
}
