# Clearhead

A calm, modern, **local-first** trusted system for capturing, clarifying, organizing, reflecting and engaging, built from a set of 1994 hand-drawn software design sketches for the Getting Things Done® workflow.

The app works on **desktop and mobile** (it's an installable PWA). On desktop you get a sidebar grouped by workflow stage; on phones you get a bottom tab bar with a big capture button, bottom sheets and a "More" launcher.

> Not affiliated with or endorsed by the David Allen Company. "Getting Things Done" and "GTD" are trademarks of their respective owner.

## Design language

The original sketches were drawn in **blue, red and green marker on "All-purpose Grid" paper**. Clearhead keeps that DNA inside a contemporary UI:

- faint grid-paper background; ink-blue / marker-red / marker-green as the accent palette
- handwritten margin labels (Caveat) over a clean Inter UI
- decision diamonds and a flow rail in the processing screen, echoing the workflow-diagram posters
- cards, bottom sheets, command palette (⌘K), toasts with undo, dark mode, reduced-motion support, and print styles for every view

## What's in it (sketch → screen)

| Sketch page | Where it lives |
|---|---|
| Initial / Current View: flags, day page (time-specific · day-specific · due by · start by · notes), week strip with day themes | **Today** |
| IN: "What's on your mind?", quick + full trigger lists, *Process now* / *Add to in-basket* | **In-basket** |
| IN / Process: actionable? → trash / someday / reference; project? → outcome + next action; < 2 min → do it (timer); delegate → Waiting For; defer → Next Actions / calendar | **Process** (one item at a time, `Y`/`N` keys) |
| Project (input) + Projects: purpose, successful outcome, brain dump → process notes one at a time, components, maybe's, resource people, next actions, waiting-for's, actions done | **Projects → project page** (with natural-planning checkpoints) |
| Next Actions: verb starters, contexts, "one only" date (only on / due by / start by / ASAP), focus area defaulting from project, "project complete? or what's the next action?" | **Next Actions** + action sheet |
| Persons: discussion agendas (drop to notes), waiting-for's → me / → them, resource for projects, interest points, special dates, notes → in-basket | **People → person page** |
| Meetings: upcoming/occurred, type, agenda (give / get / explore / decide), participants, topics → decisions → next actions → *Send to in-basket*, print | **Meetings** (pulls items from participants' running agendas) |
| Communication: to, email / phone / note / agenda, project tie, waiting for?, complete? → or "Finish email to…" | **Communicate** + compose sheet |
| Someday / Maybe: focus area, ideal vision, review via weekly list / future date / every N | **Someday / Maybe** |
| Tickler: activity, date → calendar, recur every, notify ahead, persons | **Calendar → Tickler** (drops into In on the notify date) |
| Areas of Focus: goals, active projects, next actions, someday, routines, reference | **Areas of Focus** |
| Reference lists | **Reference & Checklists** (checklists are resettable) |
| Weekly De-briefing | **Weekly De-brief** (11 guided steps with inline tools) |
| Coaching messages: "calendar is for items that expire" → move / cancel / reschedule | Coaching cards on **Today** |
| Grid sheet: entry date · outcome/activity · project · focus area · expected by (whom) / delegated · due · must start by · done | **Next Actions → Table** (actions + delegated items, sortable columns) |
| Features: "Alarm" | **Settings → Alarms**: chime + notification before time-specific items and meetings (while the app is open) |
| Features: "Tag any file/location/activity → in-basket" | Install as an app → it appears in the phone's **Share** sheet (Web Share Target, where supported); desktop **bookmarklet** in Settings |
| Coaching models: "like a Post-it on screen" | **Coaching** page; pin a model and it floats over every screen |
| Features: "Generates complete hard-copy systems" + Views (sets): current commitments | **Commitments**: printable pack, sliced by person / project / area / dates |
| Features: list sorting (due, priority, project, age, size, personal vs professional), global search, rules-based customization, print any view, retrospective archive/log | Next Actions sort/filters · **Find** + ⌘K · Settings → Rules · print buttons · Calendar → Log |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (vitest)
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build
```

Data is stored in the browser's `localStorage` (key `clearhead:v1`). Use **Settings → Export JSON** to back up or move between devices. **Load sample data** gives you a realistic week to explore.

## Deploy

`.github/workflows/deploy.yml` builds, tests and publishes `dist/` to GitHub Pages on every push to `main`. Enable it once under **Settings → Pages → Source: GitHub Actions**. The build uses relative paths and hash routing, so any static host works.

## Stack

Vite 8 · React 19 · TypeScript 5.9 · Tailwind CSS 4 · Zustand 5 (persisted) · lucide-react icons · self-hosted Inter + Caveat fonts · Vitest.

## Keyboard

`C` capture · `⌘K` / `/` find · `G` then `T/I/N/P/W/C/R/S/M/F` to jump · `Y`/`N` while processing.

On phones: swipe an action **right** to complete it, **left** to delegate it.
