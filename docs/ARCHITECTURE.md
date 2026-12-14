# Architecture

A single-page React app with no backend. All state lives in one persisted Zustand store; pages are pure views over it plus a few derived selectors.

```
┌──────────────┐   hash route    ┌───────────────┐   reads / writes   ┌──────────────────────────┐
│ router.ts    │ ──────────────▶ │ views/*.tsx   │ ◀───────────────▶ │ store.ts (Zustand +       │
│ #name hashes │                 │ components/*  │                   │ persist → localStorage)   │
└──────────────┘                 └──────┬────────┘                   └────────────┬─────────────┘
                                        │ derived data                           │ pure helpers
                                        ▼                                        ▼
                               selectors.ts · extras.ts · nlp.ts · dates.ts · coaching.ts · triggers.ts
```

## Folder map

| Path | What's there |
|---|---|
| `src/main.tsx` | mounts the app; registers the service worker in production |
| `src/App.tsx` | theme, demo seeding, share-target handling, tickler run, link interceptor, the route table, global sheets |
| `src/index.css` | design tokens (light/dark), fonts, animations, print styles |
| **`src/lib/`** | |
| `types.ts` | the whole data model (`Data`) |
| `store.ts` | the Zustand store: generic CRUD (`add` / `patch` / `remove`), domain operations, undo snapshot, toasts, sample data, `rulesFor`, `evaluateTickler`, `nextRepeat` |
| `selectors.ts` | derived data: `available()`, `dayView()`, `projectsWithoutNext()`, `projectsDueReview()`, `missedCalendar()`, `sortActions()`, `find()` |
| `extras.ts` | alarms (`dueAlarms`), share-target parsing (`sharedText`), table rows (`tableRows`, `sortRows`) |
| `nlp.ts` | natural-language quick add (`parseQuickAdd`) |
| `dates.ts` | local-date helpers (`YYYY-MM-DD` strings, never UTC) |
| `router.ts` | hash router (`#today`, `#projects-<id>`); legacy `#/a/b` still parses |
| `ui.ts` | transient UI state: open sheets, palette, compose preset |
| `useAlarms.ts` | alarm loop, chime, notifications, guarded vibration |
| `coaching.ts`, `triggers.ts` | content as data: coaching models, trigger lists, verb starters |
| `logic.test.ts` | unit tests |
| **`src/components/`** | |
| `ui.tsx` | design-system primitives |
| `Shell.tsx` | sidebar, top bar, tab bar, More sheet, global shortcuts, `NAV` definition |
| `GlobalSheets.tsx` | action editor, project follow-up, capture, compose/delegate, toasts |
| `ActionForm.tsx`, `ActionRow.tsx`, `ActionTable.tsx` | action editing, rows (with swipe), the grid view |
| `Diagrams.tsx` | processing map, criteria funnel, horizons fan, inputs skyline |
| `DayPanel.tsx`, `Coaching.tsx`, `CommandPalette.tsx`, `MindSweep.tsx`, `PostIt.tsx` | |
| **`src/habits/`** | GTD Habits module: kept apart from the core views |
| `model.ts` | the `Habits` data (`moves`, `checks`, `daily`, `weekly`), the ten moves by pillar with auto-detection (`newlyDone`), self-check statements and `band()`, `hits()` for streak dots, `vagueAction()` |
| `Habits.tsx` | `#habits` pillars, `#habits-check` self-check, `#habits-daily` daily review |
| **`src/views/`** | one file per screen; detail pages (project, person, meeting, area, list) live in the same file as their list |

## Data model (abridged; see `types.ts`)

```ts
interface Data {
  inbox: InItem[]          // raw captured "stuff"
  actions: Action[]        // next actions and calendar items
  waiting: WaitingFor[]
  projects: Project[]
  someday: SomedayItem[]
  people: Person[]
  meetings: Meeting[]
  comms: Communication[]
  ticklers: Tickler[]
  areas: Area[]            // Horizon 2
  goals: Goal[]            // Horizon 3
  horizons: Horizons       // H4 vision, H5 purpose & principles
  contexts: Context[]
  lists: RefList[]
  rules: Rule[]
  dayNotes: Record<DateStr, string>
  dayThemes: Record<DateStr, string>
  settings: Settings
  review: ReviewState
}

interface Action {
  id; title; contextId?; projectId?; areaId?; personIds
  dateKind: 'asap' | 'on' | 'by' | 'startBy'   // "one only"
  date?; time?                                  // time only with 'on'
  minutes?; energy?; priority?; scope?; notes?
  deferUntil?                                   // hidden until
  repeat?: { n; unit; from: 'completion' | 'schedule' }
  spawnedId?                                    // copy created when completed
  createdAt; doneAt?; ruleId?
}
```

IDs are UUIDs (`crypto.randomUUID`, with a fallback). Dates are local `YYYY-MM-DD` strings, so "today" matches the wall clock.

## Key behaviours

- **Availability** (`available()`): open, not `on` (calendar), not deferred past today, and, for sequential projects, only the oldest open action.
- **Repeats** (`nextRepeat()`): completing a repeating action appends a copy. Dated actions move their date; undated ones get `deferUntil`. Schedule-based repeats skip past cycles. Un-completing removes the untouched copy (`spawnedId`).
- **Tickler** (`evaluateTickler()`): jumps recurring ticklers to the latest occurrence on or before today, so missed ones collapse into one notice. Surfaces into In on the notify date, once per occurrence (`surfacedFor`). Runs on launch and when the tab becomes visible.
- **Rules** (`rulesFor()`): when a dated action is created, matching rules add offset follow-ups (never chained).
- **Undo**: destructive operations snapshot the data first; a toast offers *Undo*.
- **Persistence**: `persist` middleware, key `clearhead:v1`, `partialize` keeps only `Data`. New top-level keys fall back to their defaults when loading older saves, because of persist's shallow merge.
- **Routing**: `#section` or `#section-id` (`#calendar-2026-03-15`). A document-level click handler converts legacy `href="#/…"` links. These names suit sandboxed viewers that only pass plain `#name` hashes.
- **Embedding**: when framed, `html.framed` hides print buttons. Confirmations are in-page, because `window.confirm` may be blocked. The theme follows the host's `data-theme`.

## Zustand selector rule

Zustand 5 re-renders whenever a selector returns a new reference. Selectors that build arrays (`filter`, `sort`, spread) must be wrapped in `useShallow`, or the page loops ("maximum update depth"). Prefer selecting raw slices and deriving in the component.

## Testing

- **Unit** (`npm test`, Vitest, 28 tests): dates, tickler, rules, alarms, share parsing, table rows, router, quick-add parser, repeats, sequential availability, review cadence.
- **Smoke** (Playwright scripts used during development): every screen at desktop and phone sizes with zero console errors; the processing flow; table, Post-it, share target, bookmarklet, alarm, swipe; quick add, repeats, sequential, goals, focus timer, mind sweep, project review; framed embedding.
- **CI**: the deploy workflow runs `npm test` and `npm run build` (which typechecks) before publishing.

## Adding a feature: checklist

1. Extend `types.ts` (optional fields keep old saves loading).
2. Add store operations, or use generic `add` / `patch` / `remove`; seed it in `sampleData()` if it helps demos.
3. Put pure logic in `selectors.ts` / `extras.ts` / its own module, with tests in `logic.test.ts`.
4. Add a view in `src/views/`, a route in `App.tsx`, and an entry in `NAV` (`Shell.tsx`).
5. Use tokens and primitives from `ui.tsx`; follow the colour meanings in [DESIGN.md](DESIGN.md).
6. Run `npm test` and `npm run build`; check phone width.
7. Update the [user guide](USER_GUIDE.md) and [CHANGELOG](../CHANGELOG.md).
