# Roadmap

Ideas in rough priority order. None of these are scheduled; open an issue to discuss.

## Next
- **Drag to reorder** actions within a sequential project, and components within a project.
- **Sync across devices**, as an optional, user-owned backend or file-based sync (e.g. a JSON file in a folder you choose), keeping local-first as the default.
- **Calendar import / export (ICS)** so "only on" items appear in your existing calendar.
- **Email-to-inbox** capture (needs a small server; optional).
- **Recurring tickler presets** (birthdays from People special dates, quarterly reviews).

## Later
- **Natural-language dates in Process** (reuse `nlp.ts` in the defer step).
- **Statistics**: completion trends, average in-basket age. (Review streaks live in GTD Habits.)
- **Shared lists / agendas** with another person.
- **Localization** (dates, week start, translations).
- **Attachments** in reference lists (files stored in IndexedDB).
- **Undo history** beyond one step.

## Known limitations
- Data is per browser; no sync yet.
- Alarms only fire while the app is open.
- The share target depends on browser and platform support.
- Sequential order is creation order.
