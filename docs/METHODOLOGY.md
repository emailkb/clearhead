# Methodology & research

Clearhead starts from two artifacts and a round of research:

1. **David Allen's 1994 software sketches**: 19 hand-drawn pages on graph paper describing GTD software, shared by the project owner. They are not included in this repository.
2. **The GTD workflow poster**: used as the reference for the visual language (see [DESIGN.md](DESIGN.md)).
3. **The Getting Things Done Workbook** (David Allen & Brandon Hall, 2019): its ten moves, self-assessment and daily review shape the GTD Habits module.
4. **Research** into GTD concepts the sketches only hint at, and into how established GTD apps handle them.

This page maps each idea to the feature that implements it, and lists sources.

> **About the sources.** The research summaries below are based on search results and short excerpts from the pages listed, not full readings. The original book and the David Allen Company's own materials are the authority. Where sources disagree or have changed over time, that is noted.

---

## 1. From the sketches

| Sketch page | Idea | Clearhead |
|---|---|---|
| Features | Weekly de-briefing (customizable) "keeps life current & head clear" | Weekly De-brief; review day in Settings |
| Features | Customize list sorting: due date, priority, project, age, size, personal vs professional | Next Actions sort + filters |
| Features | Cross-reference projects ↔ actions, waiting-fors, reference, people, dates, meetings | Shared IDs throughout; project and person pages show everything linked |
| Features | Decision-making & organizing "expert system assistance" | Process wizard, coaching messages, follow-up prompts |
| Features | Retrospective calendar archive / log | Calendar → Log |
| Features | Global search | Find + ⌘K |
| Features | Rules-based customization ("every AA flight → schedule 72-hr upgrade") | Settings → Rules |
| Features | Print any view in any format (by meeting, person, dates, project) | Print styles on every view; Commitments pack |
| Features | Generates complete hard-copy systems | Commitments |
| Features | Tag any file/location/activity → in-basket | Share target + bookmarklet |
| Features | Alarm | Alarms (settings) |
| Initial / Current View | Flags: items to process, projects with no next action, previous calendar item not completed | Today flags + coaching card |
| Initial / Current View | Day page: time-specific, day-specific, due by today, start by today, day notes; week strip with day themes | Today + Calendar → Day |
| Initial screen | Views (sets): current commitments, areas of focus, goals/objectives | Commitments, Areas, Horizons |
| IN | "What's on your mind?", quick + full trigger lists, Process now / Add to in-basket | In-basket |
| IN / Process | Actionable? → discard / someday / reference; project → next action; < 2 min → do it; delegate → communication; else next actions | Process |
| Project (input) | Brain dump, process notes one at a time (to do? resource? data? option?), purpose, successful outcome, components, maybes, resource people | Project page |
| Projects | List due-dated first; plans; purpose/vision; successful outcome; actions done / next | Projects list + page |
| Next Actions | Auto-dated entries; done → "project complete? what's the next action?"; verb starters; errands; **one only**: only on / by / start by / ASAP; focus area defaults from project | Actions + follow-up prompt |
| Persons | Discussion agendas (drop to notes), waiting-fors → me / → them, resource for projects, interest points, special dates, notes → in-basket | People |
| Someday / Maybe | Focus area, include in ideal vision, review via weekly list / future date / every N | Someday / Maybe |
| Tickler | Activity, date → calendar, recur, notify ahead, persons | Calendar → Tickler |
| Meetings | Upcoming / occurred, type, agendas (give / get / explore / decide / set next), participants, topics → decisions → next actions → in-basket | Meetings |
| Communication | To, email / phone / note / agenda, project tie, waiting for?, complete? → store / discard / "finish email to…" | Communicate sheet |
| Areas of Focus | Goals & objectives, active projects, next actions, someday, routines & reminders, reference | Areas |
| Grid sheet | Entry date · outcome · project · area · expected by whom · due · must start by · done | Next Actions → Table |
| Reference lists | User lists | Reference & Checklists |
| Weekly de-briefing | Data dump → process → daily pages → calendar → projects → waiting → routines → upcoming → next actions → focus areas | Weekly De-brief steps 1–11 |
| Coaching messages | "Calendar is for items that expire only… move to next actions unless you cancel / re-schedule" | Missed-calendar coaching card |
| Coaching models | In-basket processing model; "like a Post-it on screen" | Coaching page + pinned Post-it |

## 2. From research

### Horizons of Focus
GTD describes commitments at six "altitudes": **Purpose & principles** (Horizon 5), **Vision** (4), **Goals & objectives** (3), **Areas of focus & accountability** (2), **Projects** (1), and **Calendar / actions**, the ground level that Allen calls the "runway". Higher horizons drive lower ones: purpose shapes vision, vision produces goals, goals frame areas, and all of them generate projects and actions. Older materials gave altitudes and time frames (e.g. 3–5 years for vision, 1–2 years for goals). Newer materials appear to drop the fixed time frames, so Clearhead's prompts use them loosely ("a few years out", "next year or two").

**In Clearhead:** the Horizons page (fan + six levels), goals linked to areas and projects, a "goal without a project" warning, the ground-level summary, "when to look at what", and a Weekly De-brief step for higher horizons.

Sources: [The 6 Horizons of Focus](https://gettingthingsdone.com/2011/01/the-6-horizons-of-focus/) · [The GTD Horizons of Focus for determining your priorities](https://gettingthingsdone.com/2018/12/the-gtd-horizons-of-focus-for-determining-your-priorities/) · [Keeping the Runway Clear](https://gettingthingsdone.com/2010/02/keeping-the-runway-clear/)

### Four criteria for choosing actions
In the moment, choose by **context**, then **time available**, then **energy available**, and only then **priority**. Each filter narrows the list; priority is the tiebreaker once the others leave several options.

**In Clearhead:** What now? (three questions + funnel + priority ranking + focus timer). The Next Actions filters use the same order.

Sources: [Four Criteria Model for Choosing Actions (FacileThings GTD dictionary)](https://facilethings.com/gtd-dictionary/en/four-criteria-model-for-choosing-actions) · [Choosing what to do (gettingthingsdone.com)](https://gettingthingsdone.com/2023/01/choosing-what-to-do/)

### Threefold nature of work
At any time you are doing one of three things:
- **predefined work**: working from your lists,
- **work as it shows up**: unplanned; doing it means ranking it above your lists,
- **defining work**: processing inputs and maintaining the system.

All three are real work. Defining work is what keeps the predefined lists trustworthy.

**In Clearhead:** the three panels on Today. Each shows where you stand and the move that helps: capture, what now, process / review.

Sources: [Threefold Nature of Work (PDF, gettingthingsdone.com)](https://gettingthingsdone.com/wp-content/uploads/2021/09/Threefold-Nature-of-Work.pdf) · [Threefold Model for Evaluating Daily Work (FacileThings)](https://www.facilethings.com/gtd-dictionary/en/threefold-model-for-evaluating-daily-work)

### Weekly Review: get clear, get current, get creative
The official checklist groups the review into three phases:
- **Get clear**: collect loose material, empty your head.
- **Get current**: action lists, waiting-for, calendar past and upcoming, projects, checklists.
- **Get creative**: Someday/Maybe, plus new, bold ideas.

**In Clearhead:** the Weekly De-brief is organized under those three headings, with tools inline.

Source: [Weekly Review Checklist (PDF, gettingthingsdone.com)](https://gettingthingsdone.com/wp-content/uploads/2014/10/Weekly_Review_Checklist.pdf)

### Natural Planning Model
Five phases for thinking a project through: **purpose & principles**, **outcome visioning**, **brainstorming**, **organizing**, **next actions**. It mirrors how people plan informally.

**In Clearhead:** the planning checkpoints on each project page, the "Project thinking" coaching model, and brain dump → process notes.

Sources: [Episode #285: The Natural Planning Model](https://gettingthingsdone.com/2024/11/the-natural-planning-model/) · [Natural Planning Model (FacileThings)](https://facilethings.com/gtd-dictionary/en/natural-planning-model)

### Mind sweep and trigger lists
A mind sweep is a near-complete capture of everything on your mind. An incompletion trigger list (Chapter 5 of the book, per 43 Folders) jogs memory by category.

**In Clearhead:** quick and full trigger lists (our own wording) and the guided mind sweep.

Sources: [Mind Sweep (FacileThings)](https://facilethings.com/gtd-dictionary/en/mind-sweep) · [43 Folders: mind sweep](https://www.43folders.com/2006/07/24/b2gtd-mind-sweep)

### What established GTD apps do
- **Sequential vs parallel projects; defer dates; per-project review cadence.** OmniFocus's manual describes:
  - sequential projects, where only one action is available at a time;
  - parallel projects, where all incomplete actions are available;
  - defer dates, which make an item unavailable until a date;
  - a Review perspective, where projects default to weekly review, intervals are set per project, and marking reviewed resets the next date.

  **In Clearhead:** Parallel / Sequential, **Hide until**, **Review every** + **Mark reviewed**, the Projects → Review tab, and Weekly De-brief marking weekly projects reviewed.
  Sources: [OmniFocus 3 Reference Manual — Perspectives and the sidebar](https://support.omnigroup.com/documentation/omnifocus/mac/3.4/en/perspectives-and-the-sidebar/) · [OmniFocus 3 Reference Manual (print edition)](https://support.omnigroup.com/documentation/omnifocus/mac/3.0/en/print)
- **Natural-language quick add.** Todoist's Quick Add reads dates in plain language ("tomorrow at 4pm"), labels with `@`, projects with `#`, and priority with `p1`–`p3`.
  **In Clearhead:** a similar syntax mapped onto GTD concepts: `@` for context, `#` for project, `due` / `start` / `on` for the "one only" date kinds, plus repeats.
  Source: [Use Task Quick Add in Todoist](https://www.todoist.com/help/articles/use-quick-add-in-todoist-va4Lhpzz)
- **Repeating actions** are common across GTD apps. Clearhead's two modes are *after done* and *on schedule*, the latter skipping missed cycles.

### From the GTD Workbook
The workbook turns the five steps into ten setup moves to do in order, about two a week, with a dated progress tracker, a 15-statement self-assessment taken before and after, and a daily review (calendar, emergency scan, lists, clarifying time, the four criteria).

**In Clearhead:** the GTD Habits module, kept separate from the core screens. The five steps are its pillars, each holding its moves and a live habit signal. Self-check statements, move titles and daily-review prompts are our own wording.

## 3. Design decisions worth knowing

- **Calendar is for things that expire.** Only *only on* items live on the calendar. *Due by* and *start by* stay on Next Actions and show on that day's page. Missed calendar items trigger a coaching card.
- **One date semantic per action** ("one only" in the sketch): ASAP, only on, due by, or start by. *Hide until* and *repeat* are separate because they control visibility, not meaning.
- **Bare dates in quick add mean "start by"**, so a casual "tomorrow" doesn't create a hard calendar commitment.
- **Sequential order is creation order.** It's simple and predictable; drag-to-reorder is on the [roadmap](ROADMAP.md).
- **Local-first.** No account and no server, so nothing can leak. The trade-off is no sync (see the roadmap).
