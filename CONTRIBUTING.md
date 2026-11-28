# Contributing

Thanks for helping. Clearhead is small and dependency-light; please keep it that way.

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # typecheck + production build
```

## Ground rules

- **Local-first.** No feature may require a server or account. Optional integrations must degrade gracefully.
- **GTD semantics first.** Read [docs/METHODOLOGY.md](docs/METHODOLOGY.md). In particular: the calendar is for things that expire; each action has one date meaning; In is for raw input only.
- **Colour means something.** Orange = doing, teal = defining, lime = inputs, red = attention. See [docs/DESIGN.md](docs/DESIGN.md). Use tokens, not hex values.
- **Phone and desktop.** Check 390px wide; no horizontal page scroll.
- **Pure logic gets tests.** Put it in `src/lib/` and add cases to `logic.test.ts`.
- **Zustand 5 selectors** that build arrays must use `useShallow` (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)).
- **Pinned majors**: TypeScript 5.x, React 19, Tailwind 4, Vite 8. Don't bump majors in feature PRs.

## Pull requests

1. Branch from `main`.
2. Keep PRs focused; include screenshots for UI changes (desktop + phone).
3. `npm test` and `npm run build` must pass.
4. Update the user guide and changelog when behaviour changes.

## Reporting bugs

Use the bug report template. Include browser, device, steps, and, if you can, an exported JSON with personal details removed.
