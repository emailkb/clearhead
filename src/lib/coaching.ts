import type { CoachModel } from './types'

/** Coaching models from the sketches, as data. Our own wording. */
export const COACH_MODELS: Record<CoachModel, { title: string; subtitle: string; steps: { q: string; a?: string[] }[]; footer?: string; href: string }> = {
  process: {
    title: 'In-basket processing',
    subtitle: 'One item at a time, top item first.',
    href: '#/process',
    steps: [
      { q: 'What is it?' },
      { q: 'What outcome is required?', a: ['More than one step → enter a project'] },
      { q: 'What’s the next action?', a: ['Dump it — no action', 'Do it — under 2 minutes', 'Delegate it → communicate + waiting for', 'Defer it → next actions or calendar'] },
    ],
    footer: 'Then store the original as reference, or toss it.',
  },
  planning: {
    title: 'Project thinking',
    subtitle: 'For anything that’s still fuzzy.',
    href: '#/projects',
    steps: [
      { q: 'Purpose — why does this matter?' },
      { q: 'Vision — what does wild success look like?' },
      { q: 'Brainstorm — get every idea out, no judging' },
      { q: 'Organize — components, sequences, priorities' },
      { q: 'Next actions — what’s the very next step on each moving part?' },
    ],
  },
  review: {
    title: 'Weekly de-brief',
    subtitle: 'Get clear · get current · get creative.',
    href: '#/review',
    steps: [
      { q: 'Get clear', a: ['Data dump', 'Process in-basket to zero', 'Review daily pages since last time'] },
      { q: 'Get current', a: ['Calendar — past and upcoming', 'Each project has a next action', 'Waiting-for’s chased', 'Routines & checklists OK'] },
      { q: 'Get creative', a: ['Someday / maybe — anything to activate?', 'Areas of focus in balance?'] },
    ],
  },
}
