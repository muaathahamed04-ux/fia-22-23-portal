# FIA 22/23 Portal (Web)

Bilingual (Tamil / English) academic, Baithul Maal, and student union election portal for the **SEUSL Faculty of Islamic Studies and Arabic Language (FIA) 22/23 Batch**, rewritten as a React + TypeScript + Vite + Tailwind CSS web application.

## Features

- **Student Authentication & Registration**: Sign in with a valid batch registration number (`SEU/IS/22/XXX/NNN`) or register a new student profile, persisted in browser `localStorage`.
- **Academic Hub (Home)**: Executive portal overview, quick-service shortcuts, pinned official/urgent alerts, department/degree/track filtering across all 24 FIA tracks, and an interactive official + private personal timetable.
- **Leads & Track Updates**: Browse and search Department, Degree, and Subject leads as well as track-specific lecture announcements.
- **Notes Hub**: Browse, search, filter, and upload community lecture notes and drive links.
- **Baithul Maal**: View private student dues (scoped strictly to the logged-in student) and the public income/expense ledger.
- **Election Hub**: Cast one vote per position (President, Secretary, Treasurer), view scheduled results release countdown, and enforce the results lock until release time (unless unlocked as Admin or one of up to 6 appointed Election Committee members).
- **Academic Utilities**: Interactive GPA calculator, 80% attendance eligibility tracker, and searchable batch student directory.
- **Admin Panel**: PIN-protected (`2223`, `1122`, `3344`) 6-tab management console for Alerts, Timetable, Leads, Notes, Baithul Maal (Dues & Ledger), and Election (Candidates, Voting Toggle, Release Lock, and Committee).

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server on 0.0.0.0:3000
npm run build    # Type-check and build production bundle
npm run lint     # Run ESLint
```

## Persistence Note

All application state and CRUD changes are persisted locally in the browser via `localStorage` (`fia_2223_portal_store_v1`), replacing the original Android Room database and DataStore preferences.
