# countdown

A calm countdown to the exams, deadlines and trips that matter. Add a title and a date
and see the days left, soonest first, with a bar that fills over the last 30 days.
Dates are saved in your browser's `localStorage` and never leave it.

Status: **0.1.0**. Items can be added but not yet edited or deleted. A printable view and
JSON export are planned, not built.

## Run it

Requires Node 22 and npm.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Verification (one command, same as CI):

```bash
npm run verify     # typecheck, lint, build, test
```

## Changelog

- 0.1.0: add exams, deadlines and trips, see days left with progress bars, and keep them
  across reloads.
- 0.0.1: repository scaffold (Vite, React 19, TypeScript, Vitest, ESLint, `verify`
  gate, offline and palette guardrail tests).
