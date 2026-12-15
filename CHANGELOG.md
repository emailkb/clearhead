# Changelog

All notable changes. Dates are when the change landed on `main`.

## Unreleased

### Added
- **GTD Habits** module (after *The Getting Things Done Workbook*): five pillars holding the ten setup moves, which auto-tick where the app can see them; a 15-statement **self-check** with history; a **daily review** with a 14-day streak; an 8-week weekly-review streak; a nudge on vague next actions ("look into…") in Process and the action editor.
- **GTD card deck principles**, reworded: a carousel of all 64 on the Coaching page, grouped by the five steps, purpose and mindset; **Export PDF** prints them as a grouped booklet; one a day in the daily review; a **Why** on each habit move; and a launch screen with a random one each time the app opens, with a **What's on your mind?** button that opens capture (stays until you tap, swipe or press a key, never shown for share or capture links).

### Fixed
- Printing in dark mode no longer puts light text on white paper: print and PDF always use the light palette.

## 0.3.0 — 2026-11-27

### Added
- **Horizons of Focus**: purpose & principles, vision, goals (linked to areas and projects), areas, projects and ground, with an interactive fan and "when to look at what".
- **What now?**: David Allen's four criteria (context → time → energy → priority) with a live funnel, a ranked suggestion and a focus timer.
- **Natural-language quick add**: `@context #project p1 15m tomorrow 3pm due fri start mon every week`, with "understood" chips.
- **Repeating actions** (after done / on schedule) and **hide until** (defer) dates.
- **Sequential projects**, per-project **review cadence**, **Mark reviewed** and a **Review** tab.
- **Guided mind sweep** through the trigger list.
- **Three kinds of work** panels on Today.
- Weekly De-brief step 12, **Higher horizons**; finishing a review marks weekly projects reviewed.
- Full documentation: user guide, methodology & research (with sources), design, architecture, deployment, roadmap, contributing; issue and PR templates.

### Changed
- **New visual language after the GTD workflow poster**:
  - orange = doing, teal = defining, lime = inputs;
  - condensed uppercase headings (Barlow Condensed) on warm paper;
  - original diagrams: processing map, criteria funnel, horizons fan, inputs skyline;
  - capture buttons are lime; primary actions are orange; sidebar stages carry colour dots.
- Default area colours follow the new palette.
- Unit tests: 19 → 28.

## 0.2.0 — 2026-11-27

### Added
- Next Actions **table view** (the grid sketch).
- **Alarms** for time-specific items and meetings.
- **Share target** + **bookmarklet** capture.
- **Coaching** page with a pinnable Post-it.
- **Current Commitments** printable pack.
- **Swipe gestures** on phones; collapsible mobile filters.
- Embed-friendly routing (`#name` hashes), host theme support, in-page confirms, sample-data banner, demo build.

## 0.1.0 — 2026-11-27

### Added
- First release built from the 1994 sketches:
  - capture, process wizard, next actions, projects, waiting for;
  - calendar + tickler + log, people, meetings, communicate;
  - someday/maybe, areas, reference & checklists;
  - weekly de-brief, find, rules, coaching messages;
  - responsive desktop + phone PWA, dark mode, print views.
