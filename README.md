# DayFlow — Your everyday workspace

**Quick start:** Open the root `index.html` in a modern browser — no dependencies or installation required. The modular source and tests are included below.

DayFlow is an original, offline-first personal productivity system designed for a university student or anyone managing a busy routine. It combines task management, daily planning, habit tracking, expense records, and a focus timer in one responsive interface.

## Getting started

Open `source.html` in Chrome, Edge, or another modern browser. No installation, account, API key, or online service is required. Or serve the static files:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

The first launch opens a clearly labelled **sample workspace**, not real records. Select **Start fresh** to clear the examples. The Settings page lets you change your name, currency, planning hours, focus length, and break length.

## Main modules

- **Today:** Daily schedule, due and overdue tasks, completed focus minutes, daily expenses, and habit checklist.
- **Planner:** Select a date or day of the week, create and edit timed events, reject conflicting appointments, and preview an automatic task schedule.
- **Tasks:** Create, edit, prioritize, search, filter, and complete work; track estimates and deadlines.
- **Habits:** Daily check-ins, weekly tracker, and consecutive-day streaks.
- **Spending:** Log expense descriptions, categories, dates, and amounts. Set a budget per month, review remaining amounts, and inspect spending by category. It is a tracker, not a bank connection or currency conversion tool.
- **Focus:** Configurable focus/break countdown, task-linked completed sessions, pause/resume, and session history.
- **Settings & backup:** JSON export/import with validation, demo-data reset, and personal preferences.

## Scheduling algorithm

`autoPlan` is a deterministic greedy planner:

1. Identify fixed events in the selected working-hours window.
2. Sort and merge their occupied intervals conceptually, then compute free intervals.
3. Filter unfinished tasks within the selected deadline horizon.
4. Rank tasks using both priority and deadline urgency.
5. Account for work already assigned to fixed or other future blocks.
6. Allocate up to 60-minute blocks to available intervals, leaving a 10-minute break when space permits.
7. Preview the result, report unallocated estimates, and apply only after confirmation.

Replanning replaces the selected day's previous auto-generated blocks; it does not move fixed events. For today, new blocks start no earlier than the current time.

## Architecture

| File | Function |
| --- | --- |
| source.html | Accessible app shell and navigation |
| style.css | Responsive dashboard and component styling |
| core.js | Date arithmetic, validation, conflict detection, interval planning, budgets, streaks, timer state |
| app.js | CRUD forms, view rendering, events, persistence, backup and recovery |
| core.test.cjs | Deterministic core tests |
| ui-smoke.test.cjs | Mocked-DOM runtime smoke test |

The app stores records in browser local storage and sanitizes user-entered strings before rendering. It includes no real network integration. Browser data is tied to the browser and origin or local file location, so export backups regularly. If storage is unavailable, the app surfaces a warning and still supports backup export. Timers use an absolute deadline so reopening after the deadline records the completed session once, but the app cannot send notifications when closed.

## Automated tests

```sh
node core.test.cjs
node ui-smoke.test.cjs
```

Coverage: date math, scheduling conflicts, task priority, planner interval allocation, unallocated work, replanning, duplicate allocation prevention, habit streaks, expense totals, timer pause/resume/recovery, backup schema validation and a mocked UI flow through all modules.

The UI smoke test verifies application behavior using a mocked DOM, not actual browser screenshots. This is a standalone client-side implementation rather than a multi-user, server-backed application; no cloud synchronization or banking/calendar integration is included.
