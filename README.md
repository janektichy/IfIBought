# If I Bought – Historical Investment Simulator

This is a single-page React + Vite web application that lets you explore what would have happened if you had invested in different assets over historical periods, with lump-sum and/or monthly contributions.

The app now loads **live historical time-series data** from a production-ready financial API for:

- S&P 500 index  
- Gold (spot XAU/USD)  
- Silver (spot XAG/USD)  
- Bitcoin (BTC/USD)  
- Berkshire Hathaway stock (**BRK.B**, documented below)


## 1. Tech stack

- React 18+/19 (functional components, hooks)
- Vite dev server/bundler
- Recharts for charting
- i18next / react-i18next for translations (English, Czech)
- PapaParse (still present, but S&P 500 CSV is no longer the primary data source)
- Twelve Data as the external financial data provider


## 2. Data provider and API integration

### Provider

We use **Twelve Data** as the financial data provider.

- Website: https://twelvedata.com/
- Docs: https://twelvedata.com/docs

You will need a (free or paid) Twelve Data API key to run the app against live data.


### Endpoint used

We use the **Time Series** endpoint:

- Base URL: `https://api.twelvedata.com/time_series`
- Docs: https://twelvedata.com/docs#time-series

The app calls this endpoint via the API client implemented in:

- [`marketDataService.js`](src/services/marketDataService.js:1)


### Authentication

Twelve Data uses an API key passed as a query parameter. The app expects the key in a Vite environment variable:

- Variable: `VITE_TWELVE_DATA_KEY`
- Usage: the key is read **only at build/runtime** via `import.meta.env.VITE_TWELVE_DATA_KEY` inside [`fetchFromApi()`](src/services/marketDataService.js:68)

Example request shape (conceptual):

```text
GET https://api.twelvedata.com/time_series
  ?symbol=SPX
  &interval=1day
  &outputsize=5000
  &order=asc
  &apikey=<your_key_here>
```

> Note: Secrets are **not** committed to the repo. You must define `VITE_TWELVE_DATA_KEY` locally (see Setup section).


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

Original CSV-based hook (S&P 500 only) was replaced by an asset-aware hook:

- [`loadChartData(assetKey)`](src/hooks/chartData/loadChartData.js:17)

Behavior:

- Accepts `assetKey` (e.g. `"sp500"`, `"gold"`).
- Calls [`loadAssetData(assetKey)`](src/services/marketDataService.js:94).
- Manages:
  - `data`: normalized OHLC time series.
  - `availableYears`: sorted unique list of `year` from the data.
  - `loading`: boolean loading state.
  - `error`: user‑facing error message (string or null).

Error handling:

- Network issues and API-level issues are caught and:
  - Logged to `console.error`.
  - Converted into a meaningful message stored in `error`.
  - Clear `data` and `availableYears` so downstream logic sees an empty dataset.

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
  - This remains satisfied because the normalized data from Twelve Data includes those fields via [`normalizeTimeSeries()`](src/services/marketDataService.js:31).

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

- Historical data per asset is cached in-memory via `assetCache` inside [`marketDataService.js`](src/services/marketDataService.js:41).
- Subsequent selections of the same asset during the session do **not** hit the API again, avoiding unnecessary network and rate-limit pressure.


### Responsiveness and large datasets

- Twelve Data `outputsize` is capped at `5000`, which is sufficient for full long-term daily histories for these assets on most plans.
- The investment calculations in [`chartCalculator`](src/models/chartCalculator.js:1) operate on the normalized data and aggregate to **per-year** results for charting, which is already a strong downsampling step from daily bars.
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
- A Twelve Data API key (free or paid)

### 7.2 Install dependencies

```bash
npm install
```


### 7.3 Configure environment

Create a `.env.local` file in the project root (same level as `package.json`) with:

```bash
VITE_TWELVE_DATA_KEY=your_twelvedata_api_key_here
```

Notes:

- Do **not** commit this file.
- Vite exposes it at runtime as `import.meta.env.VITE_TWELVE_DATA_KEY`.
- If the key is missing, [`fetchFromApi()`](src/services/marketDataService.js:68) will throw a clear error.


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


## 8. How to extend with additional assets or providers

### 8.1 Adding a new built-in asset

1. **Add symbol mapping**

   In [`ASSETS`](src/services/marketDataService.js:7), append a new entry:

   ```js
   newAssetKey: {
     key: 'newAssetKey',
     label: 'My New Asset',
     symbol: 'MY_SYMBOL',
     interval: '1day' // or appropriate interval string
   }
   ```

2. **Verify provider symbol**

   - Check Twelve Data docs to ensure the symbol is valid (`symbol` and `interval`).

3. **The rest is automatic**

   - [`getAvailableAssets()`](src/services/marketDataService.js:132) will include it.
   - The asset selector in [`Main`](src/pages/Main.jsx:241) will render it.
   - Data will be fetched, cached, normalized, and fed into existing calculators and charts.


### 8.2 Switching or adding a second data provider

If you later want to add another provider (or switch away from Twelve Data):

1. Keep the **normalization contract** the same – i.e. always produce:

   ```ts
   { timestamp, date, year, open, high, low, close, volume, price }
   ```

2. Encapsulate provider-specific logic behind the same public interface:

   - [`loadAssetData(assetKey)`](src/services/marketDataService.js:94)

3. Optionally factor out a provider abstraction, e.g.:

   - `provider: "twelvedata" | "other"` in `ASSETS`.
   - A `loadFromProvider(assetConfig)` function that delegates based on provider name.

As long as `loadAssetData()` returns the normalized array, everything else in the app (filters, chart, scenarios) will continue to work without modification.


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


## 10. Files overview (relevant to this integration)

- API client & normalization:
  - [`src/services/marketDataService.js`](src/services/marketDataService.js:1)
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

This documentation should give you a complete picture of how live data is integrated, how to configure API access, and how to extend the app with additional assets or data providers while keeping the architecture clean and modular.
