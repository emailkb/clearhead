import type { DateStr } from './types'
import { diffDays } from './dates'

/** Principles from David Allen's GTD card deck, numbered as in the deck. Our own wording. */
export const CARDS: { n: number; title: string; text: string }[] = [
  { n: 1, title: 'Relax to perform', text: 'The more relaxed you can be, the more power you can put out.' },
  { n: 2, title: 'Who’s in charge?', text: 'Whatever makes you react too much or too little has a hold on you, and usually uses it.' },
  { n: 3, title: 'What pulls at you', text: 'Anything that isn’t where it belongs, or isn’t how it should be, is an open loop tugging at your attention.' },
  { n: 4, title: 'Why things stall', text: 'Things seldom stall for want of time. They stall because nobody has defined what doing them looks like.' },
  { n: 5, title: 'On your mind, not done', text: 'As a rule, the more something occupies your mind, the less of it is actually getting done.' },
  { n: 6, title: 'Think it once', text: 'You never need to think the same thought twice, unless you enjoy thinking it.' },
  { n: 7, title: 'Tidy up weekly', text: 'People feel best about their work right after tidying up, finishing off, getting clear and renegotiating every agreement with themselves and others. Make that a weekly event, not a yearly one.' },
  { n: 8, title: 'Hope or trust', text: 'Every choice to act is, in the end, intuitive. The work is moving from hoping you picked right to trusting that you did.' },
  { n: 9, title: 'Feel good about choosing', text: 'There will always be more to do than you can do. What you need is to feel good about what you choose.' },
  { n: 10, title: 'Clear mind, keep ideas', text: 'Aim to get projects and situations out of your head without losing any idea that might prove useful.' },
  { n: 11, title: 'Picture wild success', text: 'When did you last imagine things going spectacularly well?' },
  { n: 12, title: 'Any idea first', text: 'Hold out for a good idea before allowing any ideas, and you’ll end up with very few.' },
  { n: 13, title: 'Know why to win', text: 'Everyone likes to win. If you aren’t completely clear on why you’re doing something, winning isn’t possible.' },
  { n: 14, title: 'Back to purpose', text: 'When a decision is hard, going back to the purpose is often the only way through.' },
  { n: 15, title: 'Never enough', text: 'When you don’t know why you’re doing something, no amount of it ever feels like enough.' },
  { n: 16, title: 'See it first', text: 'Often a thing has to exist in your head before it can exist in your life.' },
  { n: 17, title: 'Rule things out', text: 'One good way to work out what something could be is to find everything it most likely isn’t.' },
  { n: 18, title: 'Still on your mind?', text: 'A project that keeps nagging at you still needs more thinking and planning.' },
  { n: 19, title: 'Habits, not skills', text: 'Being more productive takes no new skills, only new habits about when and where you use the ones you have.' },
  { n: 20, title: 'Right thought, right time', text: 'Thinking about the right things at the right moment, with tools to catch your best thinking, multiplies both your output and your creativity.' },
  { n: 21, title: 'A place to focus', text: 'You need a dedicated place to work: at home, at the office and, if it comes to it, on the move.' },
  { n: 22, title: 'Make it easy', text: 'Capturing, thinking, processing and organizing as you go are hard enough. Always have tools that make them as easy as they can be.' },
  { n: 23, title: 'It comes down to lists', text: 'Once you know how to process what comes in and what to organize, all that’s left is making and keeping lists.' },
  { n: 24, title: 'Tools you enjoy', text: 'A simple way to get more done: use organizing tools you genuinely enjoy using.' },
  { n: 25, title: 'Filing should be easy', text: 'If filing isn’t quick, practical and even a little enjoyable, you’ll avoid doing it at all.' },
  { n: 26, title: 'What processing means', text: 'To process something isn’t to spend time on it. It’s to decide what it is and what it calls for, then send it where it belongs.' },
  { n: 27, title: 'Name the next step', text: 'Until you know the next physical action, there’s thinking left to do before anything can move.' },
  { n: 28, title: 'Deciding how to decide', text: 'Work out what you would need to do in order to make the decision.' },
  { n: 29, title: 'Quick wins count', text: 'Even your most important projects hold more two-minute actions than you’d expect.' },
  { n: 30, title: 'Organized to look up', text: 'You can only keep your attention on the bigger picture if your organization has no leaks.' },
  { n: 31, title: 'Lists by where and how', text: 'Think hard about which actions you can and can’t do in which places and with which tools, then build your lists around that.' },
  { n: 32, title: 'Inbox at zero', text: 'Keeping email at zero takes far less energy than keeping it at a thousand.' },
  { n: 33, title: 'Not really out of mind', text: 'Putting something out of sight doesn’t put it out of mind. Underneath, it’s still there.' },
  { n: 34, title: 'Keep every idea', text: 'You never have to lose an idea about any project, theme or topic.' },
  { n: 35, title: 'Someday isn’t scrap', text: 'Someday/maybe items aren’t leftovers. Some may turn out to be the most interesting, creative things you ever take on.' },
  { n: 36, title: 'Not yet is a decision', text: 'Choosing not to decide yet is fine, as long as you have a system that holds what you’ve chosen not to decide.' },
  { n: 37, title: 'What you can ignore', text: 'A good checklist is valuable for telling you what you can safely stop worrying about.' },
  { n: 38, title: 'Seconds a day', text: 'Reviewing usually takes only a few seconds a day, if you look at the right things at the right moment.' },
  { n: 39, title: 'Ideas come anywhere', text: 'Your best thinking about work tends to show up away from work.' },
  { n: 40, title: 'Trust your gut more', text: 'In the end you always have to go with your intuition, but there’s plenty you can do to trust it more.' },
  { n: 41, title: 'Productive on off days', text: 'Being off your game is no reason not to get a lot done.' },
  { n: 42, title: 'Know your work', text: 'You can’t feel good about what you choose to do until you’re clear on what your work actually is.' },
  { n: 43, title: 'The pull of urgent', text: 'Getting absorbed in whatever is urgent right now is often easier than facing your in-tray, your email and everything else left open.' },
  { n: 44, title: 'Which level is calling?', text: 'There’s always a chance to get clearer on your priorities at some level. Notice which horizon is asking for your attention.' },
  { n: 45, title: 'Ground level first', text: 'Steering from the top while the ground level is out of control is probably the least effective thing you can do.' },
  { n: 46, title: 'Define your job', text: 'A job you aren’t completely clear on will always feel like too much.' },
  { n: 47, title: 'Where are you headed?', text: 'Without knowing where you’re headed, you can never tell when you’ve done enough.' },
  { n: 48, title: 'Prompts to think', text: 'Set up systems and triggers that get you thinking about your projects and situations more often, more easily and more deeply.' },
  { n: 49, title: 'Make room for thoughts', text: 'Form often shapes function. Create a setting for capturing thoughts and you’ll find thoughts you didn’t know you had.' },
  { n: 50, title: 'A home for every idea', text: 'If there’s nowhere good to keep bad ideas, there’s probably nowhere good to keep the good ones either.' },
  { n: 51, title: 'Clear, then create', text: 'Clear the backlog, set up a space for thinking, and give your projects some creative attention. That alone puts you well ahead of most people.' },
  { n: 52, title: 'Where guilt comes from', text: 'Anxiety and guilt don’t come from having too much to do. They follow automatically from breaking promises you made to yourself.' },
  { n: 53, title: 'Spell it out', text: 'Promises are much easier to keep when you know exactly what you promised.' },
  { n: 54, title: 'Fix the leaks', text: 'Energy spent bailing out a leaky boat is energy not spent rowing it.' },
  { n: 55, title: 'Bridge the gap', text: 'Without a next action, the distance between where things stand and what you need to do can be endless.' },
  { n: 56, title: 'Drop the dark pictures', text: 'Stop picturing the worst and your energy will always rise.' },
  { n: 57, title: 'Don’t wait for pressure', text: 'Putting off deciding what to do until the last minute creates huge waste and stress you don’t need.' },
  { n: 58, title: 'Start before you’re pushed', text: 'Starting things on your own initiative, before outside pressure or inner stress forces you to, builds solid self-worth that carries into every part of your life. You steer your own course, and the more you act like it, the better things go.' },
  { n: 59, title: 'What complaining says', text: 'Complaining shows someone either won’t risk acting on something they could change, or won’t build what they can’t change into their plans. It’s a brief, empty way of feeling right.' },
  { n: 60, title: 'Momentum builds belief', text: 'Once you start making things happen, you start believing you can. And that belief makes more things happen.' },
  { n: 61, title: 'Three core questions', text: 'What does this mean to me? What do I want to be true about it? What’s the next step to get there? Sooner or later we have to answer these about everything. Thinking this way, with tools that back it up, will help you in ways you can’t yet picture.' },
  { n: 62, title: 'Room to improve', text: 'Nearly every project could be done better, and there’s now endless information out there to help you do it.' },
  { n: 63, title: 'Turn stuff into actions', text: 'Everything we’re trying to organize has to be turned into concrete things we need to do.' },
  { n: 64, title: 'Where it matters most', text: 'Productivity is at its best when you define specific projects and next actions for the things that really affect your quality of life.' },
]

export const card = (n: number) => CARDS.find((c) => c.n === n)

/** The deck grouped for reading: the five steps, then the bigger picture and the inner side. Each card sits in one group. */
export const CARD_GROUPS: { name: string; intro: string; cards: number[] }[] = [
  { name: 'Capture', intro: 'Get everything out of your head and into a place you trust.', cards: [3, 5, 6, 10, 20, 33, 34, 39, 49] },
  { name: 'Clarify', intro: 'Decide what each thing means and what, if anything, to do about it.', cards: [4, 26, 27, 28, 29, 32, 43, 53, 55, 61, 63] },
  { name: 'Organize', intro: 'Lists, files and tools that hold every decision you’ve made.', cards: [21, 22, 23, 24, 25, 30, 31, 35, 36, 37, 50] },
  { name: 'Reflect', intro: 'Look over the whole system often enough to keep trusting it.', cards: [7, 38, 48, 51] },
  { name: 'Engage', intro: 'Choose what to do now, and feel good about the choice.', cards: [8, 9, 40, 41, 57] },
  { name: 'Purpose and perspective', intro: 'Why you’re doing it, what success looks like, and which level needs your attention.', cards: [11, 12, 13, 14, 15, 16, 17, 18, 42, 44, 45, 46, 47, 54, 62, 64] },
  { name: 'Mindset', intro: 'The inner side: calm, control, promises to yourself and momentum.', cards: [1, 2, 19, 52, 56, 58, 59, 60] },
]

/** One card per day, the same all day, walking through the deck in order. */
export function cardOfDay(d: DateStr) {
  const i = diffDays(d, '2026-01-01') % CARDS.length
  return CARDS[(i + CARDS.length) % CARDS.length]
}
