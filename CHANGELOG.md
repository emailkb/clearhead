# Changelog

All notable changes. Dates are when the change landed on `main`.

## Unreleased

### Added
- **Backup reminder**: Today flags it when you haven't exported for 7+ days (or ever). Settings → Your data shows the last export and whether the browser keeps your data.
- Clearhead asks the browser not to clear its storage (`navigator.storage.persist()`).
- **Undo** for Trash and Eliminate while processing.

### Changed
- The deploy workflow also publishes to Cloudflare Pages once `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are set as repository secrets.

### Fixed
- Actions of projects set to Someday, Done or Dropped no longer appear on Next Actions, Today, What now?, the weekly review or the counts.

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
