// Mind-sweep prompts. The "quick" set comes straight from the In-basket sketch;
// the full list is our own wording, grouped so it can be scanned in a minute or two.

export const QUICK_TRIGGERS = [
  { label: 'Agreements?', hint: 'Anything you said you would do — to anyone, including yourself.' },
  { label: 'Interactions?', hint: 'Calls to return, emails to answer, people to follow up with.' },
  { label: 'Incompletions?', hint: 'Things started but not finished.' },
  { label: 'Events?', hint: 'Upcoming trips, birthdays, deadlines, appointments.' },
  { label: 'New to-dos?', hint: 'Anything that popped up today.' },
  { label: 'Distractions?', hint: 'What keeps tugging at your attention?' },
  { label: 'New ideas?', hint: 'Possibilities, improvements, “wouldn’t it be nice if…”' },
]

export const FULL_TRIGGERS: { group: string; items: string[] }[] = [
  { group: 'Work — commitments', items: ['Projects started, not finished', 'Projects to start', 'Promises to your boss, team, clients', 'Reports and documents due', 'Presentations and talks', 'Budgets and forecasts', 'Hiring, reviews, feedback owed'] },
  { group: 'Work — communication', items: ['Emails to send or answer', 'Calls to make or return', 'Messages waiting on you', 'Meetings to set up or cancel', 'Things to delegate', 'Decisions others are waiting on'] },
  { group: 'Work — systems', items: ['Tools and software to set up', 'Files to organize or back up', 'Equipment to fix or order', 'Admin and expenses', 'Learning and training'] },
  { group: 'Waiting on others', items: ['Replies you are expecting', 'Deliveries and orders', 'Repairs and services', 'Loans and borrowed items', 'Approvals and sign-offs'] },
  { group: 'Home', items: ['Repairs and maintenance', 'Furniture and improvements', 'Cleaning and organizing', 'Garden and outdoors', 'Vehicles', 'Utilities and subscriptions'] },
  { group: 'Money', items: ['Bills to pay', 'Taxes and paperwork', 'Banking and investments', 'Insurance', 'Big purchases to research'] },
  { group: 'People', items: ['Family plans', 'Friends to catch up with', 'Birthdays and special dates', 'Thank-yous and gifts', 'Favours promised'] },
  { group: 'Health & self', items: ['Appointments to book', 'Exercise and habits', 'Food and shopping', 'Rest and holidays', 'Hobbies and creative projects', 'Things you want to learn'] },
  { group: 'Errands', items: ['Shopping', 'Returns', 'Pick-ups and drop-offs', 'Post office, bank, pharmacy'] },
  { group: 'Community', items: ['Volunteering', 'School or neighbourhood', 'Groups and clubs', 'Events to attend'] },
]

/** Verb starters from the Next Actions sketch — physical, visible actions. */
export const ACTION_VERBS = ['Call', 'Email', 'Draft', 'Brainstorm', 'Review', 'Edit', 'Read', 'Buy', 'Organize', 'Take', 'Ask', 'Book', 'Send', 'Fix', 'Research']
