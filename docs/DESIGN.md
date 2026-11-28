# Design

Clearhead's visual language takes after the **GTD workflow poster**: a flat, diagrammatic map where colour carries meaning, thick paths show flow, and condensed uppercase labels name each region. None of the poster's artwork is reproduced. Every diagram in the app is drawn from scratch and doubles as live status.

## Colour means something

| Token | Light | Dark | Meaning | Used for |
|---|---|---|---|---|
| `--act` (orange) | `#e45f19` | `#ff8b4d` | **Predefined work**: the doing | primary buttons, next actions, the "yes" path, projects, "then priority" |
| `--ink` (teal) | `#1b7285` | `#6cc4d6` | **Defining work**: clarifying, organizing, reviewing | links, selection, chips, labels, the defining-work bowl |
| `--lime` / `--green` | `#b9d23a` / `#5e7f0e` | `#c3dc4b` / `#b4d24c` | **Inputs** and the not-actionable side | capture buttons, in-basket, incubate, reference, done ticks |
| `--red` | `#d2402f` | `#ff7a69` | overdue, needs attention | late dates, stalled projects, missed calendar |
| `--amber` | `#b97a0e` | `#f0b54e` | soon / warning | start-by today, expected replies |
| `--bg` / `--surface` | warm paper `#f6f5ee` / white | `#10151a` / `#172027` | ground | |

All colours are CSS variables in `src/index.css`. Tailwind reads them through `@theme inline` (`bg-act`, `text-ink`, `bg-lime`…), so changing one token re-themes the whole app. Dark mode redefines the same tokens under `.dark`. The app sets `.dark` from your preference, the embedding host's `data-theme`, or the OS setting.

**Area colours** (`AREA_COLORS` in `src/lib/store.ts`) use the same family so area dots sit comfortably beside the semantic colours.

## Type

| Role | Face | Where |
|---|---|---|
| Display | **Barlow Condensed** 600/700, uppercase | page titles, section labels, diagram labels, eyebrows (the `Hand` component) |
| Body | **Inter** (variable) | everything else |
| Handwriting | **Caveat** | only for *your own* notes: day themes, day notes, the pinned Post-it |

All three are self-hosted through `@fontsource`, so the app works offline.

## Signature diagrams (`src/components/Diagrams.tsx`)

| Diagram | Screen | What it shows |
|---|---|---|
| **Processing map**: "what is it?" → "is it actionable?", a teal *defining work* bowl, an orange arc (projects · defer · delegate · do it) and a lime arc (trash · incubate · reference) | Process | the current step is enlarged; the path you've taken lights up |
| **Limiting-criteria funnel**: context → time available → energy, narrowing bars with live counts, then an orange "then priority" pill | What now? | how many actions survive each filter |
| **Three kinds of work**: lime *unplanned*, orange *predefined*, teal *defining* panels | Today | counts + the one helpful move for each |
| **Horizons fan**: concentric bands from Ground (orange) through H1–H2 (teal) to H3–H5 (lime) | Horizons | tap or Enter a band to jump to that level |
| **Inputs skyline**: buildings, a lime ground line, input icons feeding "stuff" | In-basket | decorative (`aria-hidden`) |

## Components

`src/components/ui.tsx` holds the primitives:
- `Button` (primary = orange, `soft` = teal tint, `lime`, `teal`, `green`, `danger`, `ghost`, `secondary`),
- `Chip`, `Card`, `Sheet` (a bottom sheet on phones, a dialog on desktop), `Segmented`, `Field`, `Input`, `Select`, `Textarea`, `CheckCircle`,
- `InlineEdit`, `PageHeader`, `Section`, `Empty`, `Kbd`, `Hand` (condensed caps label).

Inputs accept `w-*` / `h-*` overrides; a helper drops the defaults so Tailwind conflicts can't hide them.

## Layout & responsiveness

- **Desktop (≥1024px)**: fixed sidebar grouped by stage. Each stage has a colour dot: Engage and Organize orange, Capture & clarify lime, Connect and Reflect teal.
- **Phone**: sticky top bar, bottom tab bar (Today · In · ＋ · Next · More) and a "More" launcher grid. Sheets slide up from the bottom; filters fold away; swipe gestures on actions.
- No horizontal page scroll at 390px. Wide tables scroll inside their own container.

## Accessibility

- Keyboard: every control is reachable; shortcuts for capture, search and navigation; `Y`/`N` while processing; `Esc` closes sheets; diagram bands are focusable buttons.
- Focus rings on inputs; `aria-label`s on icon buttons; checkboxes use `role="checkbox"` + `aria-checked`.
- `prefers-reduced-motion` shortens animations to near zero.
- Meaning never depends on colour alone: every coloured state also has text ("Due Today", "No next action defined", "hidden until…").

## Print

`@media print` hides chrome (`.no-print`), removes shadows and keeps cards from splitting across pages. The **Commitments** page is laid out as a paper document.
