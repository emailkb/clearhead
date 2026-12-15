# User guide

This guide walks through every screen in roughly the order you'd use them in a day. If you're new to GTD, read [the five moves](#the-five-moves) first. For the thinking behind each feature, see [METHODOLOGY.md](METHODOLOGY.md).

- [The five moves](#the-five-moves)
- [Getting started](#getting-started)
- [Capture: In-basket, mind sweep, quick capture](#capture)
- [Clarify: Process](#clarify-process)
- [Next Actions and quick-add syntax](#next-actions)
- [What now?](#what-now)
- [Projects](#projects)
- [Calendar, tickler and log](#calendar)
- [Waiting For and Communicate](#waiting-for-and-communicate)
- [People and Meetings](#people-and-meetings)
- [Someday / Maybe, Reference & Checklists](#someday-maybe-reference-checklists)
- [Weekly De-brief](#weekly-de-brief)
- [Horizons of Focus and Areas](#horizons-of-focus-and-areas)
- [Commitments, Coaching, Find](#commitments-coaching-find)
- [GTD Habits](#gtd-habits)
- [Settings](#settings)
- [Phone tips](#phone-tips)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [FAQ](#faq)

---

## The five moves

| Move | Question it answers | Where in Clearhead |
|---|---|---|
| **Capture** | What has my attention? | In-basket, Capture (`C`), mind sweep, share sheet, bookmarklet |
| **Clarify** | What is it, and what does it mean to me? | Process |
| **Organize** | Where does the result belong? | Next Actions, Projects, Calendar, Waiting For, Someday, Reference |
| **Reflect** | Is my system current and complete? | Weekly De-brief, Horizons, project review |
| **Engage** | What should I do right now? | Today, What now?, Next Actions |

Colours mean the same thing everywhere (see [DESIGN.md](DESIGN.md)):
- **orange** is *doing*: predefined work, next actions, primary buttons
- **teal** is *defining*: clarifying, reviewing, links, selection
- **lime** is *inputs* and the not-actionable side: capture, incubate, reference
- **red** means overdue or needs attention

## Getting started

On first open you'll see three choices:

- **Start with a mind sweep** opens the capture sheet so you can empty your head into the in-basket.
- **Follow the 10 moves** opens [GTD Habits](#gtd-habits), a step-by-step setup path.
- **Explore with sample data** loads a realistic week: four projects, three people, a meeting, ticklers, goals, and a sequential project. A banner reminds you it's sample data. **Clear sample data** (or Settings → Reset everything) gives you a clean start, and you can undo straight after.

Your data stays in this browser only. See [FAQ](#faq) for backups.

<img src="images/welcome.jpg" alt="Welcome card" width="760">

## Capture

### Quick capture (anywhere)
Press **C** on desktop, or tap the lime **＋** in the phone tab bar. Type one thought per line, then press **⌘/Ctrl + Enter** or tap **Add to In**. Don't decide anything yet.

### In-basket page
<img src="images/in-basket.jpg" alt="In-basket" width="760">

- **What's on your mind…?** is a lined page for longer dumps. **Add to in-basket** keeps going; **Process now** jumps to clarifying.
- **Quick trigger list**: tap a prompt (Agreements? Interactions? …) to focus on that question.
- **Full trigger list**: grouped prompts (work, home, money, people, health…) to jog your memory.
- **Guided mind sweep**: walks the trigger list one group per screen with a capture box. Everything lands in In. Use it when you start, or when your head feels full again.
- Each item shows its age and source (meeting, tickler, share…). Click an item to edit its text; hover (or tap the bin on phones) to delete.

### Capture from elsewhere
- **Phone share sheet**: install Clearhead to your home screen (browser menu → *Add to Home screen* / *Install app*). Where the platform supports web share targets (Android Chrome does; iOS Safari may not), Clearhead appears in the Share menu.
- **Desktop bookmarklet**: Settings → *Tag anything → In-basket* → drag **+ Clearhead** to your bookmarks bar. Click it on any page to file that page's title and link.

## Clarify: Process

<img src="images/process.jpg" alt="Process with the decision map" width="760">

Process takes the **top item first, one at a time**. The map on the left lights up the path as you answer:

1. **What is it?** Rename the item if needed.
2. **Is it actionable?** (`Y` / `N`) Or use the shortcuts **Activate / Incubate / Eliminate**.
   - **No** → **Trash**, **Someday / maybe** (choose how to be reminded: weekly review, a future date, or every N days), or **Reference** (pick or create a list).
3. **More than one step?** (`Y` / `N`)
   - **Yes** → name the **project outcome** ("Kitchen shelves installed", not "Shelves"), optionally describe success, pick an area and due date. Then define its next action.
4. **What's the next action?** A physical, visible step. Tap a verb chip (Call…, Draft…, Buy…) to start it.
5. **Less than 2 minutes?** (`Y` / `N`)
   - **Yes** → **Do it**: a countdown timer runs. **Done** logs it; **Taking longer** moves on.
6. **Delegate or defer?**
   - **Delegate** → choose the person and how (email, phone, text, note, their agenda) and an expected date. It goes to **Waiting For**, and can open your mail app.
   - **Defer** → set context, *when* (as soon as I can / only on… / due by… / start by…), project, area, and optional details.

**Later** skips an item without losing it. **Pin guide** keeps the processing model on screen as a Post-it.

## Next Actions

<img src="images/next-actions-table.jpg" alt="Next actions table view" width="760">

Your menu of options, grouped by **context** (Calls, Computer, Errands, Office, Home, Agendas, Read / Review, Anywhere; edit them in Settings).

- **Filter** by context chip, time available, energy, area, and personal/professional. On phones, tap **Sort & filter**.
- **Sort** by context, due date, priority, project, age, time needed or energy.
- **List / Table**: the table is the spreadsheet-style view from the original sketches: entered · outcome/activity · project · focus area · expected by (whom) · due · must start by · done. It includes delegated items. Click a header to sort.
- **Complete** with the circle, or swipe right on phones. If it was a project's last open action, Clearhead asks: *project complete, or what's the next action?*
- Click any action to edit it.

### What's hidden, and why
An action is **not** on Next Actions when it is:
- on the calendar (*only on* a date, so it lives on that day),
- **hidden until** a future date,
- or not the first open action of a **sequential** project.

### Quick-add syntax
Type into the quick-add bar; the chips under it show what was understood.

<img src="images/quick-add.jpg" alt="Quick add parsing" width="760">

| Type | Means |
|---|---|
| `@calls` | context whose name starts with "calls" |
| `#offsite` | active project whose title contains "offsite" |
| `p1` `p2` `p3` (or `!1`…) | priority |
| `15m` `1h` | time needed |
| `today` `tonight` `tomorrow` `fri` `next mon` `in 3 days` `next week` `next month` `2026-12-01` `12/1` | a date |
| `3pm` `3:30pm` `15:00` `at 9am` | a time |
| `due fri` / `by fri` | deadline (Due by) |
| `start mon` | start date |
| `on fri` | calendar (Only on) |
| `daily` `weekly` `monthly` `yearly` `every week` `every 2 weeks` `every tuesday` | repeat |

Rules: a bare date **with** a time goes on the calendar; a bare date **without** a time means *start by*. Unknown `@`/`#` words stay in the title.

### Action details
In the action sheet: title (with verb chips), context, **when — one only** (as soon as I can · only on · due by · start by), project, focus area (defaults from the project), people, minutes, energy, priority, personal/professional, **hide until**, **repeat** (every day / week / 2 weeks / month / 3 months / year; *after done* or *on schedule*), notes. **Delegate** turns it into a communication + Waiting For.

**Repeating actions**: completing one creates the next copy. *After done* counts from the day you finish; *on schedule* keeps fixed dates and skips missed cycles. Undated repeats come back as a "hidden until" date. Un-completing removes the copy again.

## What now?

<img src="images/what-now.jpg" alt="What now?" width="760">

Answer three questions: **where are you**, **how much time** do you have, **how much energy**. The funnel shows the list narrowing at each step; **priority** decides among what's left. It ranks overdue and due-today deadlines first, then P1–P3, then start-by dates, then age.

- **Start** opens a focus timer (counts up toward the estimate; 25 minutes if none). **Done** completes it.
- **Something else** skips to the next suggestion; **Already done** completes it.
- Actions without an estimate count as 15 minutes; without an energy level, as medium.

## Projects

<img src="images/project.jpg" alt="Project page" width="760">

**List tabs:**
- **Active**, sorted with due-dated projects first.
- **No next action**: stalled projects.
- **Review**: projects whose review interval has passed.
- **Someday**, **Completed**.

**Project page:**
- **Status, area, due date.**
- **Parallel / Sequential**: sequential shows only the oldest open action on Next Actions.
- **Review every** (day / week / 14 / 30 / 90 days) and **Mark reviewed**.
- **Goal**: link the project to a Horizon 3 goal.
- **Planning checkpoints** (Purpose → Vision → Brainstorm → Organize → Next actions) turn green as you fill them in.
- **Brain dump**: free text. **Process notes** turns each line into a next action, component, option, resource, or discards it.
- **Components / sequences / priorities**: a checklist with a progress bar on the card.
- **Current next actions** (with quick add), **waiting for's**, **resource people**, **data / notes**, related **meetings**, **actions done**.

## Calendar

<img src="images/calendar-week.jpg" alt="Calendar week" width="760">

- **Day**: the day page from the sketches: time-specific timeline, day-specific items, due by today, start by today, reminders (ticklers, birthdays, expected replies, project deadlines), and **day-specific notes** (things to *know*, not do). Type a short **theme / location** for the day ("Office", "→ PHL").
- **Week** and **Month** overviews; tap a day to open it.
- **Tickler**: an activity, a date (shows on the calendar), optional **recur every**, **notify ahead**, and the people involved. On the notify date it drops into your in-basket; recurring ones roll forward.
- **Log**: a running archive of what got done, received, met and completed over the last 30 days.

**Missed calendar items**: if something *only on* a past date wasn't done, Today shows a coaching card. The calendar is for things that expire, so **move it to Next Actions**, **re-schedule**, mark done, or cancel.

## Waiting For and Communicate

- **Waiting For** groups by person or date. It shows how long ago you delegated and when you expect a reply (red when late). **Nudge** drafts a follow-up email; tick when received.
- **Communicate / delegate** (from an action, a person, or the Communicate page): to whom, how (email / call / text / note / their agenda), subject, notes, project, and **expect a response?** (adds Waiting For with an expected date).
  - **Send** opens your mail or phone app.
  - **Save draft** keeps it in the outbox.
  - **Not finished → next action** creates "Finish email to…" so it doesn't fall through the cracks.

## People and Meetings

<img src="images/person.jpg" alt="Person page" width="760">

**People** holds, for each person:
- a running **discussion agenda** (tick items, then **drop to notes** with a date stamp),
- **waiting for's** in both directions (*→ me*, what you owe; *→ them*, what you're waiting on),
- which projects they're a **resource** for,
- interests, **special dates** (shown on the calendar), ticklers that involve them,
- notes, with **Send to In-basket** for a selected passage.

**Meetings**:
- upcoming / occurred,
- type, date, time, project, participants,
- a proposed agenda in four parts: *info to give · info to get · options to explore · choices to make*,
- **pull items from participants' running agendas**.

When it has occurred, record each **topic → decisions → next actions (what / who / due)** and **send them to the in-basket** to process.

## Someday / Maybe, Reference & Checklists

- **Someday / Maybe**:
  - grouped by area, with ★ to mark ideas that belong in your ideal vision;
  - choose how to be reminded (weekly review, a future date, or every N days);
  - **Activate** sends it to In, **Make it a project** creates one, **Keep incubating** pushes the date out.
- **Reference** lists hold information. **Checklists** have tickable items, a progress bar and **Reset**. You can tie either to an area, and pasting many lines adds many items.

## Weekly De-brief

<img src="images/weekly-review.jpg" alt="Weekly de-brief" width="760">

Twelve steps in three phases. Each one opens with its own tools, so you can act without leaving the page.

- **Get clear**
  1. Data dump
  2. Process in-basket
  3. Review daily pages since last time
- **Get current**
  4. Today's calendar
  5. Project review: add next actions inline, mark done or someday
  6. Waiting-for review: received? follow up?
  7. Routines & checklists
  8. Upcoming 14 days: edit day themes inline
  9. Next actions
- **Get creative**
  10. Someday / maybe
  11. Focus areas
  12. Higher horizons (as needed)

**Finish** records the date, marks every weekly-cadence project as reviewed, and resets the checklist. Today flags it when it's been 7+ days.

## Horizons of Focus and Areas

<img src="images/horizons.jpg" alt="Horizons of Focus" width="760">

Six levels, read top-down. Tap a band of the fan to jump to its level.

| Level | What you keep there |
|---|---|
| **H5 Purpose & principles** | why you do what you do; standards you hold |
| **H4 Vision** | wild success a few years out, written as if it's true |
| **H3 Goals** | 1–2 year outcomes, each with an area, target date, and linked projects. A goal with no active project is flagged. |
| **H2 Areas** | roles and responsibilities to keep in balance |
| **H1 Projects** | counts: active, stalled, serving a goal |
| **Ground** | today's calendar, available actions, waiting for, in-basket |

**When to look at what** suggests a cadence for each level. **Areas of Focus** has its own page per area: goals text, routines & reminders (resettable), active projects, next actions, someday items, reference lists and resource people.

## Commitments, Coaching, Find

- **Commitments**: a paper-style pack of calendar, next actions by context, projects with their next action, waiting for, agendas by person, someday, and areas & goals. Filter by person, project, area and dates, then **Print** or save as PDF.
- **Coaching**: the three thinking models (processing, project planning, weekly de-brief). **Pin as Post-it** floats one over every screen. Also lists the coaching messages the app shows and when, and the 64 **principles** from David Allen's GTD card deck, in our own words. They show one at a time: use the arrows, swipe, or tap a group (Capture, Clarify, Organize, Reflect, Engage, Purpose and perspective, Mindset). **Export PDF** opens the print dialog with the whole deck laid out by group; choose **Save as PDF**. Each time you open Clearhead, a launch screen shows one at random and stays until you tap, swipe or press any key. Its **What's on your mind?** button goes straight to the capture box. Sharing into Clearhead or using the capture bookmarklet skips it.
- **Find** (and ⌘K): search everything by keyword; filter by person, project, area, date range; include or hide completed.

## GTD Habits

A separate module (sidebar → **Habits**) for building the GTD habit, after *The Getting Things Done Workbook*'s ten moves. The five steps are its pillars:

| Pillar | Moves | Habit signal |
|---|---|---|
| Capture | 1 one in-tray for paper · 2 a capture tool at hand · 3 a full mind sweep | items waiting in In |
| Clarify | 4 in-basket to empty · 5 email inbox to zero | next actions that start vaguely |
| Organize | 6 next actions, waiting for and someday lists · 7 one projects list, a next action on each · 8 reference folders | projects without a next action |
| Reflect | 9 a first weekly review | weeks reviewed (last 8) |
| Engage | 10 a daily review | days reviewed (last 14) |

- **Moves** that Clearhead can see (3, 4, 6, 7, 9, 10) tick themselves and keep the date. The rest happen off-screen (paper, email, folders), so tick them by hand. **Why** under each move opens the principle behind it.
- **Self-check**: fifteen statements rated 1 to 5, scored out of 75. Take it before the moves and retake it later; past results show side by side, and low scores point to the move that helps.
- **Daily review**: a thought for today from the GTD card deck, then calendar first, an emergency scan, your lists, time to clarify, and the four criteria. **Mark today's review done** adds a day to the streak.
- **Wording check**: in Process and the action editor, a next action that starts with "look into", "deal with", "handle" and similar gets a nudge toward a concrete verb.

## Settings

- **Appearance**: system / light / dark.
- **Rhythm**: weekly de-brief day; length of the "do it now" timer.
- **Alarms**: chime + notification before time-specific items and meetings (5–60 minutes ahead). These only fire while the app is open.
- **Tag anything → In-basket**: share-sheet and bookmarklet instructions.
- **Contexts**: rename, re-emoji, reorder, add, delete.
- **Rules**: "when a dated action containing *keyword* is created → add *action* N days before/after".
- **Your data**: export / import JSON, load sample data, reset everything (both ask you to tap twice).
- **Keyboard** reference.

## Phone tips

<img src="images/mobile-more.jpg" alt="Phone More launcher" width="260">

- Bottom tabs: **Today · In · ＋ capture · Next · More** (everything else).
- Swipe an action **right** to complete, **left** to delegate.
- Install to the home screen for full-screen use, offline loading, and the share sheet.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `C` | Capture |
| `⌘K` / `Ctrl+K` / `/` | Command palette and search |
| `G` then `T` `I` `N` `P` `W` `C` `R` `S` `M` `F` | Today, In, Next, Projects, Waiting, Calendar, Review, Someday, Meetings, Find |
| `Y` / `N` | Answer yes/no while processing |
| `Esc` | Close a sheet or the palette |
| `⌘/Ctrl + Enter` | Add captured text |

## FAQ

**Where is my data?** In this browser's `localStorage`. It isn't synced. Use Export / Import JSON to back up or move devices.

**Will I lose data if I clear my browser?** Yes. Export first.

**Why didn't an alarm fire?** Alarms need the app open. Phones may also pause background tabs, and notifications need permission.

**Why don't print, notifications or the share sheet work in the preview link?** Embedded previews block those features. They work when the app runs as its own site (e.g. GitHub Pages).

**Can several people share one system?** Not yet; see the [roadmap](ROADMAP.md).
