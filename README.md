# If I Bought – Historical Investment Simulator

If I Bought is a frontend-only educational app that shows what could have happened if you invested in different assets over time.

Users can simulate:
- a one-time lump-sum investment,
- monthly contributions,
- or both combined.

The app compares historical outcomes using built-in datasets and visualizes results with clear metrics and charts.

Application also offers an option to filter out the best/worst performing periods of a defined length.

## What this app is for

- Learning long-term investing behavior across different market periods.
- Comparing assets and contribution strategies.
- Exploring best/worst historical windows for a selected setup.

This is a simulator, not a trading platform or financial advice tool.

## Included assets

- S&P 500
- Gold
- Silver
- Bitcoin
- Berkshire Hathaway (BRK.B)

## How it works

- Historical data is bundled locally in [`src/data`](src/data).
- No live API calls are required.
- After build, the app works offline.

## Tech stack

- React + Vite
- Recharts
- i18next (English/Czech)

## Run locally

```bash
npm install
npm run dev
```

For production preview:

```bash
npm run build
npm run preview
```
