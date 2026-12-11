<div align="center">

# Clearhead

**A calm, local-first trusted system for capture, clarify, organize, reflect and engage.**
Built from David Allen's 1994 hand-drawn GTD software sketches. Its visual language takes after the GTD workflow poster.

Works on desktop and phone · installable PWA · no account, no server · your data stays in your browser

[User guide](docs/USER_GUIDE.md) · [Methodology & research](docs/METHODOLOGY.md) · [Design](docs/DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Deploy](docs/DEPLOYMENT.md) · [Roadmap](docs/ROADMAP.md) · [Changelog](CHANGELOG.md)

<img src="docs/images/today.jpg" alt="Clearhead Today screen: flags, the three kinds of work, and the day page" width="860">

</div>

> Not affiliated with or endorsed by the David Allen Company. "Getting Things Done" and "GTD" are trademarks of their owner. The poster that inspired the visual design is their copyrighted work, and none of its artwork is reproduced here; Clearhead's diagrams are original.

---

## What it does

| | |
|---|---|
| **Capture** | A quick-capture sheet anywhere (`C`, or the lime ＋ on phones), a lined "What's on your mind?" page, quick and full trigger lists, a **guided mind sweep**, a phone share-sheet target and a desktop bookmarklet. |
| **Clarify** | **Process** walks one item at a time through the decision map: actionable? → trash / incubate / reference, or project → next action → do it (2-minute timer) / delegate / defer. Press `Y`/`N` to answer. |
| **Organize** | Next Actions by context (list or spreadsheet-style **table**), Projects (parallel or **sequential**, review cadence, natural-planning checkpoints, brain dump → process notes), Waiting For, Calendar + tickler + log, Someday/Maybe, Reference & checklists, People, Meetings, Communicate. |
| **Reflect** | An 11-step **Weekly De-brief** (get clear · get current · get creative), **Horizons of Focus** (purpose → vision → goals → areas → projects → ground), project review queue, printable **Current Commitments**, coaching models you can pin as a Post-it. |
| **Engage** | **What now?** applies David Allen's four criteria (context → time → energy → then priority) and suggests one thing, with a focus timer. Today shows the three kinds of work: unplanned, predefined and defining. |
| **Speed** | Natural-language quick add: `Call Sam tomorrow 3pm @calls #offsite p1 15m every week`. ⌘K command palette and global search. Repeating actions, "hide until" dates, rules ("every *flight* → request upgrade 3 days before"), alarms, swipe gestures. |

<table>
<tr>
<td><img src="docs/images/process.jpg" alt="Processing map" width="420"></td>
<td><img src="docs/images/what-now.jpg" alt="What now? with the limiting-criteria funnel" width="420"></td>
</tr>
<tr>
<td><img src="docs/images/horizons.jpg" alt="Horizons of Focus fan" width="420"></td>
<td><img src="docs/images/today-dark.jpg" alt="Today in dark mode" width="420"></td>
</tr>
</table>

<p align="center">
<img src="docs/images/mobile-today.jpg" alt="Phone: Today" width="200">
<img src="docs/images/mobile-next.jpg" alt="Phone: Next actions" width="200">
<img src="docs/images/mobile-process.jpg" alt="Phone: Process" width="200">
<img src="docs/images/mobile-more.jpg" alt="Phone: More launcher" width="200">
</p>

## Quick start

```bash
git clone https://github.com/emailkb/clearhead.git
cd clearhead
npm install
npm run dev          # http://localhost:5173
```

Click **Explore with sample data** for a realistic week, or **Start with a mind sweep** to begin with your own.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm test` | Unit tests (Vitest): dates, tickler, rules, alarms, parser, repeats, availability, router |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm run preview` | Serve the production build |
| `VITE_DEMO=1 npx vite build --outDir dist-demo` | Demo build that opens on the sample week |

Requires Node 20+ (CI uses Node 22).

## Your data

Everything lives in your browser's `localStorage` under `clearhead:v1`. Nothing is sent anywhere. Use **Settings → Your data → Export JSON** to back up or move to another device. Clearing site data deletes it, so export regularly.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which installs, runs the tests, builds and publishes to GitHub Pages and Cloudflare Pages. Turn GitHub Pages on once under **Settings → Pages → Source: GitHub Actions**. The site will then be at `https://emailkb.github.io/clearhead/`. Cloudflare Pages (`https://clearhead-f52.pages.dev`) needs two repository secrets first; see [Cloudflare Pages setup](docs/DEPLOYMENT.md#cloudflare-pages). Any other static host works too; see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Stack

Vite 8 · React 19 · TypeScript 5.9 · Tailwind CSS 4 · Zustand 5 (persisted) · lucide-react · self-hosted Inter, Barlow Condensed and Caveat · Vitest · Playwright for smoke tests. About 7,000 lines, no backend.

## Keyboard

`C` capture · `⌘K` or `/` find · `G` then `T` today, `I` in, `N` next, `P` projects, `W` waiting, `C` calendar, `R` review, `S` someday, `M` meetings, `F` find · `Y`/`N` while processing · `Esc` closes sheets.
On phones: swipe an action **right** to complete, **left** to delegate.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Bug reports and feature ideas are welcome as GitHub issues.
