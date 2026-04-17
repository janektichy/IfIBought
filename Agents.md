# Agents.md

## Project snapshot
- Frontend-only single page simulator for historical investing scenarios.
- Stack: React + Vite + Recharts + i18next.
- Users choose an asset, time range, and contribution strategy (lump sum and/or monthly).
- App calculates historical outcome and renders summary metrics plus charts.

## Current product scope
- Educational long-term simulation tool, not a trading platform.
- Built-in curated assets (currently S&P 500, Gold, Silver, Bitcoin, Berkshire Hathaway BRK.B).
- No backend, no account system, no live broker/API integration.
- Data is bundled locally and works offline after build.

## Architecture
- App entry and composition:
  - [index.html](index.html)
  - [src/main.jsx](src/main.jsx)
  - [src/App.jsx](src/App.jsx)
  - [src/pages/Main.jsx](src/pages/Main.jsx)
- Main UI parts:
  - [src/components/Toolbar.jsx](src/components/Toolbar.jsx)
  - [src/components/FilterForm.jsx](src/components/FilterForm.jsx)
  - [src/components/OverviewBox.jsx](src/components/OverviewBox.jsx)
  - [src/components/Chart.jsx](src/components/Chart.jsx)
  - [src/components/ScenarioWindowResult.jsx](src/components/ScenarioWindowResult.jsx)

## Data flow
1. Asset datasets are loaded from local JSON files in [src/data](src/data).
2. Data service normalizes asset series in [src/services/marketDataService.js](src/services/marketDataService.js).
3. Chart hook prepares data and available years in [src/hooks/chartData/loadChartData.js](src/hooks/chartData/loadChartData.js).
4. Growth and window calculations run in [src/models/chartCalculator.js](src/models/chartCalculator.js).
5. Results render in overview and chart components from [src/pages/Main.jsx](src/pages/Main.jsx).

## State and persistence
- Session configuration is managed in [src/models/appConfigModel.js](src/models/appConfigModel.js).
- Persists:
  - Main scenario filters.
  - Scenario 2 filters.
  - Selected asset key.
  - Unit and language preferences.
- Storage model is session-based (`sessionStorage`), intentionally lightweight.

## Internationalization and UI
- Language resources:
  - [src/locales/en.json](src/locales/en.json)
  - [src/locales/cz.json](src/locales/cz.json)
- i18n setup: [src/i18n.js](src/i18n.js)
- Dark responsive layout and animations: [src/styles/layout.css](src/styles/layout.css)

## Technical constraints
- Pure frontend application; no server-side validation layer.
- Historical datasets are static and representative (not guaranteed exchange-grade precision).
- Core calculation pipeline expects normalized entries with date/year/price compatibility.

## Developer commands
- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Lint: `npm run lint`
- Build: `npm run build`
- Preview build: `npm run preview`

## Agent change guidelines
- Keep architecture frontend-only unless explicitly requested otherwise.
- Preserve app-config/session keys for backward compatibility when possible.
- If adding a new asset, follow existing dataset + service registration pattern in [src/services/marketDataService.js](src/services/marketDataService.js).
- Reuse existing calculation and hook pipeline instead of duplicating business logic.
- Keep translations in sync across [src/locales/en.json](src/locales/en.json) and [src/locales/cz.json](src/locales/cz.json).
