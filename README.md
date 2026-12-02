# Dawn Shift — Jetlag Recovery Planner

A responsive jetlag recovery planner built for **Earth Voyage Hub** with React, TypeScript, and Tailwind CSS.

## Features
- **3-Step Recovery Wizard**: Searchable city selector (43 global hubs with IANA time zones), DST-aware time shift calculation via `Intl.DateTimeFormat`, automatic flight duration calculation, and sleep/caffeine habit toggles.
- **Day-by-Day Recovery Plan (`src/lib/plan.ts`)**: Generates pre-flight (`Day -3` to `Day -1`), flight-day, and post-arrival (`Day +1` to recovery) windows for sleep, daylight exposure, and caffeine cutoffs. *(Simulated general wellness guidance, not medical advice.)*
- **Responsive Views**: Horizontal 24-hour timeline ribbon on desktop (`>= 768px`) and expandable day rows on mobile (`< 768px`).
- **Export & Persistence**: Save plans to `localStorage`, export `.ics` calendar events, print with dedicated print CSS, and toggle between English (`EN`) and Georgian (`ქართ`).

## Running Locally
```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Build & Typecheck
```bash
npm run lint
npm run build
```
