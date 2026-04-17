# If I Bought – Historical Investment Simulator

This is a single-page React + Vite web application that lets you explore what would have happened if you had invested in different assets over historical periods, with lump-sum and/or monthly contributions.

The app now uses **local, static historical datasets** bundled with the code.
There are **no live API calls**; everything runs fully offline once built.

Currently supported assets:

- S&P 500 index
- Gold
- Silver
- Bitcoin
- Berkshire Hathaway stock (**BRK.B**)


## 1. Tech stack

- React 18+/19 (functional components, hooks)
- Vite dev server/bundler
- Recharts for charting
- i18next / react-i18next for translations (English, Czech)
- PapaParse (still present for legacy CSV support, but the primary data source is now JSON files in `src/data/`)


## 2. Data sources and static datasets

### High-level approach

Instead of querying a live API at runtime, the app ships with a curated set of static historical datasets placed under:

- `src/data/sp500.json`
- `src/data/gold.json`
- `src/data/silver.json`
- `src/data/bitcoin.json`
- `src/data/berkshire_brkb.json`

Each file contains a simplified **monthly time series** with one end-of-month row:

```json
{ "date": "YYYY-12-31", "close": number }
```

These monthly “close” values are:

- Inspired by well-known historical series (e.g. Shiller S&P data, Yahoo Finance, LBMA, public crypto exchange history).
- Approximate and representative rather than perfectly precise.
- Chosen to capture key long-term market behavior:
  - Great Depression, post-war growth, stagflation, dot-com bubble, GFC 2008, 2020 crash, etc. for S&P 500.
  - 1970s/1980s gold and silver spikes, long consolidations, and the 2000s bull markets.
  - Major Bitcoin cycles (early adoption, 2017, 2021 bull runs, drawdowns after peaks).
  - Long-term compounding behavior of Berkshire Hathaway BRK.B.

The app does **not** store daily data. It stores monthly rows and uses them directly for monthly contribution steps, while still summarizing results by year in charts and overview metrics.


### Static data format and normalization

The JSON schema is intentionally minimal:

```json
[
  { "date": "1928-12-31", "close": 17.66 },
  { "date": "1929-12-31", "close": 23.97 },
  ...
]
```

The data loading layer adapts this into the richer structure expected by the existing calculators:

```ts
{
  timestamp: Date,
  date: Date,   // alias for compatibility with existing code
  year: number,
  open: number, // equal to close (we only need a price level)
  high: number,
  low: number,
  close: number,
  volume: null,
  price: number // alias of close, used by chart calculators
}
```

This normalization is performed in:

- [`normalizeStaticSeries()`](src/services/marketDataService.js:67)


### Asset definitions

Internal asset keys are defined in [`ASSETS`](src/services/marketDataService.js:20):

- **S&P 500**
  - UI label: `S&P 500`
  - Internal asset key: `sp500`
  - Data file: [`src/data/sp500.json`](src/data/sp500.json:1)

- **Gold**
  - UI label: `Gold`
  - Internal asset key: `gold`
  - Data file: [`src/data/gold.json`](src/data/gold.json:1)

- **Silver**
  - UI label: `Silver`
  - Internal asset key: `silver`
  - Data file: [`src/data/silver.json`](src/data/silver.json:1)

- **Bitcoin**
  - UI label: `Bitcoin`
  - Internal asset key: `bitcoin`
  - Data file: [`src/data/bitcoin.json`](src/data/bitcoin.json:1)

- **Berkshire Hathaway (BRK.B)**
  - UI label: `Berkshire Hathaway (BRK.B)`
  - Internal asset key: `berkshire`
  - Data file: [`src/data/berkshire_brkb.json`](src/data/berkshire_brkb.json:1)

The mapping object lives in [`ASSETS`](src/services/marketDataService.js:20), and is also exposed via:

- [`getAvailableAssets()`](src/services/marketDataService.js:130) – used by the UI asset selector.

> NOTE (historical): earlier versions of this project documented Twelve Data as a live provider and referenced symbols like `SPX`, `XAU/USD`, etc. That integration is now **obsolete**; all data is loaded from the static JSON files listed above.


### Symbol mappings

Internal asset keys are defined in [`ASSETS`](src/services/marketDataService.js:7):

- **S&P 500**  
  - UI label: `S&P 500`  
  - Internal asset key: `sp500`  
  - Twelve Data symbol: `SPX`  
  - Type: index-like symbol  
- **Gold**  
  - UI label: `Gold`  
  - Internal asset key: `gold`  
  - Twelve Data symbol: `XAU/USD`  
  - Type: spot gold vs USD
- **Silver**  
  - UI label: `Silver`  
  - Internal asset key: `silver`  
  - Twelve Data symbol: `XAG/USD`  
  - Type: spot silver vs USD
- **Bitcoin**  
  - UI label: `Bitcoin`  
  - Internal asset key: `bitcoin`  
  - Twelve Data symbol: `BTC/USD`  
  - Type: cryptocurrency vs USD
- **Berkshire Hathaway**  
  - UI label: `Berkshire Hathaway (BRK.B)`  
  - Internal asset key: `berkshire`  
  - Twelve Data symbol: `BRK.B`  
  - Type: US stock, **Class B** shares (chosen for higher liquidity and more common retail usage)

The mapping object lives in [`ASSETS`](src/services/marketDataService.js:7), and is also exposed via:

- [`getAvailableAssets()`](src/services/marketDataService.js:132) – used by the UI asset selector.


### Normalization format

The Twelve Data `time_series` endpoint returns an array of OHLC bars under `values`. We normalize each item into a unified internal format via:

- [`normalizeTimeSeries()`](src/services/marketDataService.js:31)

Normalized structure:

```ts
{
  timestamp: Date,
  date: Date,        // alias for compatibility with existing code
  year: number,
  open: number,
  high: number,
  low: number,
  close: number,
  volume: number | null,
  price: number      // alias of `close` – used by chart calculator
}
```

The normalization:

- Parses `datetime`, `open`, `high`, `low`, `close`, `volume`.
- Skips invalid rows.
- Sorts results in **ascending** order by time (`oldest → newest`).


### API client module

The client is implemented in:

- [`marketDataService.js`](src/services/marketDataService.js:1)

Key exports:

- [`ASSETS`](src/services/marketDataService.js:7) – static asset metadata and API symbols.
- [`loadAssetData(assetKey)`](src/services/marketDataService.js:94) – main public loader for a given asset key.
- [`getAvailableAssets()`](src/services/marketDataService.js:132) – returns a list of `{ key, label }` pairs for UI.

Internals:

- [`fetchFromApi()`](src/services/marketDataService.js:68)  
  - Builds the `time_series` URL with query params.
  - Reads the Twelve Data key from `import.meta.env.VITE_TWELVE_DATA_KEY`.
  - Handles network errors, HTTP errors, and Twelve Data error payloads (`status: "error"`).
- [`normalizeTimeSeries()`](src/services/marketDataService.js:31)  
  - Converts provider schema to the internal OHLC format above.
- In-memory cache:  
  - Implemented by `assetCache` in [`marketDataService.js`](src/services/marketDataService.js:41).  
  - Shape: `{ [assetKey: string]: NormalizedBar[] }`.  
  - [`loadAssetData()`](src/services/marketDataService.js:94) serves cached data if available, otherwise fetches and caches.


## 3. Data loading hook and error handling

Original CSV-based hook (S&P 500 only) was replaced by an asset-aware hook, and then refactored again to use **only local static data**.

- [`loadChartData(assetKey)`](src/hooks/chartData/loadChartData.js:17)

Behavior:

- Accepts `assetKey` (e.g. `"sp500"`, `"gold"`).
- Calls [`loadAssetData(assetKey)`](src/services/marketDataService.js:112).
- Manages:
  - `data`: normalized OHLC time series.
  - `availableYears`: sorted unique list of `year` from the data.
  - `loading`: boolean loading state.
  - `error`: user‑facing error message (string or null).

Error handling:

- Because data is fully local, there are no network errors or rate limits.
- If a misconfigured asset key or malformed JSON is encountered, the hook:
  - Logs the error via `console.error`.
  - Sets a user-friendly error message in `error`.
  - Clears `data` and `availableYears` so downstream logic sees an empty dataset.

The hook is consumed from the main page:

- [`Main`](src/pages/Main.jsx:27) via:

```js
const { data, availableYears, loading, error } = loadChartData(selectedAsset);
```


## 4. UI changes

### 4.1 Asset selector row

A new **top filter row** was added in the main page:

- Component: [`Main.jsx`](src/pages/Main.jsx:27)
- Renderer: `renderAssetSelector()` in [`Main`](src/pages/Main.jsx:241)
- Styling: `.asset-filter-row` and related classes in [`layout.css`](src/styles/layout.css:147)

Features:

- Dropdown listing the five assets:

  - S&P 500  
  - Gold  
  - Silver  
  - Bitcoin  
  - Berkshire Hathaway (BRK.B)

  Data comes from [`getAvailableAssets()`](src/services/marketDataService.js:132).

- On change:
  - `handleAssetChange()` in [`Main`](src/pages/Main.jsx:90) updates:
    - React state `selectedAsset`.
    - Persisted `assetKey` in session config via [`setSelectedAssetKey()`](src/models/appConfigModel.js:118).
  - Clears current chart, summary, and Scenario 2 results until the new dataset is fully loaded and filters are applied.

- Loading and error states:
  - While `loading` is true, a small inline status text shows `assets.loading`.
  - If `error` is present (and not loading), it shows a red error label using `assets.errorGeneric`.

Relevant translations:

- English: [`en.json`](src/locales/en.json:1)  
- Czech: [`cz.json`](src/locales/cz.json:1)  

`assets` section:

```json
"assets": {
  "label": "Asset",
  "loading": "Loading data…",
  "errorGeneric": "Unable to load data for the selected asset. Please try again later."
}
```

and Czech equivalents.


### 4.2 Integration with existing filters and charts

The existing investment filters and chart/statistics are **reused unchanged**, but now operate on the selected asset’s dataset:

- [`calculateGrowthData()`](src/models/chartCalculator.js:1)  
- [`calculateBestWindows()`](src/models/chartCalculator.js:65)

Key wiring:

- [`Main`](src/pages/Main.jsx:46) calls `calculateGrowthData()` whenever:
  - Either initial config filters are valid after data load, or
  - The user submits the primary filter form via `handleFilterChange()`.

- The calculators expect entries with `{ date, year, price }`:
- This remains satisfied because the normalized data includes those fields via [`normalizeStaticSeries()`](src/services/marketDataService.js:67).

- Scenario 2 (best/worst windows) still uses the same underlying dataset `data` and `availableYears` for the currently selected asset.

As a result:

- All existing filters, charts, and computed metrics now automatically recompute based on the **current asset’s** dataset, without duplicating calculation logic per asset.


## 5. State, configuration, and persistence

The app uses `sessionStorage` for configuration via:

- [`appConfigModel.js`](src/models/appConfigModel.js:1)

Existing configuration:

- Filters for main scenario (`filters`).
- Scenario 2 filters (`scenario2Filters`).
- Display currency unit (`app-unit`).
- Language (`app-language`).

New asset configuration:

- Default asset key: `sp500`.
- Stored in the shared `app-config` object under `assetKey` via:

  - [`getSelectedAssetKey()`](src/models/appConfigModel.js:104)  
  - [`setSelectedAssetKey(assetKey)`](src/models/appConfigModel.js:118)

Usage:

- On initial mount of [`Main`](src/pages/Main.jsx:27), `selectedAsset` state is seeded from `getSelectedAssetKey()`.
- Asset selector changes both the React state and the persisted `assetKey`.
- This makes asset selection survive reloads **within the same browser session**.


## 6. Performance and UX

### Caching

- Historical data per asset is cached in-memory via `assetCache` inside [`marketDataService.js`](src/services/marketDataService.js:43).
- Subsequent selections of the same asset during the session reuse the parsed arrays instead of re-normalizing the JSON.


### Responsiveness and large datasets

- Datasets are monthly and curated, so they remain compact while improving realism (hundreds of rows per asset).
- The investment calculations in [`chartCalculator`](src/models/chartCalculator.js:1) operate on monthly points and aggregate to **per-year** results for charting.
- Scenario 2 calculations reuse the same annual aggregation logic (`calculateGrowthData()` per window), which is efficient enough for the typical year ranges used in the UI.


### Error and loading UX

- While data is being fetched for the selected asset:
  - The asset selector row shows `Loading data…`.
- On API or network error:
  - A short message is shown in the same row.
  - The rest of the UI remains usable; filters and scenarios simply have empty datasets until data is available.
- When switching assets, existing results are cleared until the new data arrives and the user runs or restores a simulation.


## 7. How to run the app

### 7.1 Prerequisites

- Node.js (LTS recommended)
- npm (bundled with Node)

### 7.2 Install dependencies

```bash
npm install
```


### 7.3 Configure environment

No special environment variables are required for data access.
All historical data is loaded from JSON files in `src/data/`, so you can run the app without any API keys.


### 7.4 Start development server

```bash
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173/`).


### 7.5 Production build

```bash
npm run build
npm run preview
```


## 8. How to extend with additional assets

### 8.1 Adding a new built-in asset

1. **Create a data file**

   Add a new JSON file under `src/data/`, for example:

   - `src/data/my_index.json`

   Use the same schema (monthly rows recommended):

   ```json
   [
     { "date": "1980-01-31", "close": 100.0 },
     { "date": "1980-02-29", "close": 101.0 }
   ]
   ```

2. **Register the asset**

   In [`ASSETS`](src/services/marketDataService.js:20), append a new entry:

   ```js
   import myIndexRaw from '../data/my_index.json';

   export const ASSETS = {
     // existing assets...
     myIndex: {
       key: 'myIndex',
       label: 'My Index',
       raw: myIndexRaw
     }
   };
   ```

3. **The rest is automatic**

   - [`getAvailableAssets()`](src/services/marketDataService.js:130) will include it.
   - The asset selector in [`Main`](src/pages/Main.jsx:241) will render it.
   - Data will be normalized by [`normalizeStaticSeries()`](src/services/marketDataService.js:67) and fed into existing calculators and charts.


### 8.2 (Optional) Using different data resolutions

If you later want to store monthly or daily data instead of annual closes:

1. Keep the JSON consistent per file (all entries at the same granularity).
2. Adjust `normalizeStaticSeries()` (or add a new adapter) so that:
   - It still outputs entries with `{ date: Date, year: number, price: number }`.
   - Yearly growth in [`calculateGrowthData()`](src/models/chartCalculator.js:1) remains meaningful (e.g. use first/last price per year from the denser series).

As long as `loadAssetData()` returns a normalized array in the same shape, the rest of the app will continue to function.


## 9. How the asset selector ties into data fetching

High-level flow:

1. User chooses an asset in the top row selector in [`Main`](src/pages/Main.jsx:241).
2. `handleAssetChange()` in [`Main`](src/pages/Main.jsx:90):
   - Updates `selectedAsset` state.
   - Persists `assetKey` using [`setSelectedAssetKey()`](src/models/appConfigModel.js:118).
   - Clears current results.
3. `selectedAsset` is passed into [`loadChartData(selectedAsset)`](src/hooks/chartData/loadChartData.js:17).
4. [`loadChartData()`](src/hooks/chartData/loadChartData.js:17):
   - Calls [`loadAssetData(selectedAsset)`](src/services/marketDataService.js:94).
   - Sets `data`, `availableYears`, `loading`, `error`.
5. [`Main`](src/pages/Main.jsx:46) reacts to `data` / `availableYears` change:
   - Validates filters from config.
   - If valid, runs [`calculateGrowthData()`](src/models/chartCalculator.js:1) and updates chart and summary.
6. All charting and scenario logic reuses the new `data` in exactly the same way, regardless of which asset produced it.


## 9. How the asset selector ties into data loading

High-level flow:

1. User chooses an asset in the top row selector in [`Main`](src/pages/Main.jsx:241).
2. `handleAssetChange()` in [`Main`](src/pages/Main.jsx:90):
   - Updates `selectedAsset` state.
   - Persists `assetKey` using [`setSelectedAssetKey()`](src/models/appConfigModel.js:118).
   - Clears current results.
3. `selectedAsset` is passed into [`loadChartData(selectedAsset)`](src/hooks/chartData/loadChartData.js:16).
4. [`loadChartData()`](src/hooks/chartData/loadChartData.js:16):
   - Calls [`loadAssetData(selectedAsset)`](src/services/marketDataService.js:112).
   - Sets `data`, `availableYears`, `loading`, `error`.
5. [`Main`](src/pages/Main.jsx:46) reacts to `data` / `availableYears` change:
   - Validates filters from config.
   - If valid, runs [`calculateGrowthData()`](src/models/chartCalculator.js:1) and updates chart and summary.
6. All charting and scenario logic reuses the new `data` in exactly the same way, regardless of which asset produced it.


## 10. Files overview (relevant to this integration)

- Static data & normalization:
  - [`src/services/marketDataService.js`](src/services/marketDataService.js:1)
  - [`src/data/sp500.json`](src/data/sp500.json:1)
  - [`src/data/gold.json`](src/data/gold.json:1)
  - [`src/data/silver.json`](src/data/silver.json:1)
  - [`src/data/bitcoin.json`](src/data/bitcoin.json:1)
  - [`src/data/berkshire_brkb.json`](src/data/berkshire_brkb.json:1)
- Data-loading hook:
  - [`src/hooks/chartData/loadChartData.js`](src/hooks/chartData/loadChartData.js:1)
- App configuration and persistence:
  - [`src/models/appConfigModel.js`](src/models/appConfigModel.js:1)
- Growth and scenario calculations:
  - [`src/models/chartCalculator.js`](src/models/chartCalculator.js:1)
- Main page composition and asset selector:
  - [`src/pages/Main.jsx`](src/pages/Main.jsx:27)
- Layout and styling:
  - [`src/styles/layout.css`](src/styles/layout.css:1)
- Translations:
  - [`src/locales/en.json`](src/locales/en.json:1)
  - [`src/locales/cz.json`](src/locales/cz.json:1)

This documentation should give you a complete picture of how the static data pipeline is structured, how to run the app without any external APIs, and how to extend it with additional assets while keeping the architecture clean and modular.
