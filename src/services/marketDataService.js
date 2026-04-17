// Static market data service
// --------------------------
// This module replaces the previous Twelve Data API client with a purely
// local, static data provider. All historical prices are bundled as JSON
// files under src/data. There are **no runtime network calls** anymore.

import sp500Raw from '../data/sp500.json';
import goldRaw from '../data/gold.json';
import silverRaw from '../data/silver.json';
import bitcoinRaw from '../data/bitcoin.json';
import berkshireRaw from '../data/berkshire_brkb.json';

/**
 * Asset keys used across the app. These are stable internal identifiers
 * that map to specific local datasets and UI labels.
 */
export const ASSETS = {
  sp500: {
    key: 'sp500',
    label: 'S&P 500',
    // Data source:
    //   - Based on long-run S&P 500 yearly closes inspired by public series
    //     such as Robert Shiller's data and Yahoo Finance (approximate).
    //   - Expanded into monthly points (one per month) in src/data/sp500.json
    //     so calculations can use month-level contribution steps.
    raw: sp500Raw
  },
  gold: {
    key: 'gold',
    label: 'Gold',
    // Data source:
    //   - Approximate yearly USD gold prices inspired by historical series
    //     from sources like the World Gold Council / LBMA and Yahoo Finance.
    //   - Expanded into monthly points (one per month) in src/data/gold.json.
    raw: goldRaw
  },
  silver: {
    key: 'silver',
    label: 'Silver',
    // Data source:
    //   - Approximate yearly USD silver prices, loosely based on historical
    //     spot data (e.g. LBMA, market history). Values are representative,
    //     not exact, and capture major moves like the 1980 spike.
    //   - Expanded into monthly points (one per month) in src/data/silver.json.
    raw: silverRaw
  },
  bitcoin: {
    key: 'bitcoin',
    label: 'Bitcoin',
    // Data source:
    //   - Approximate yearly BTC/USD levels inspired by public exchange
    //     histories (Mt. Gox, Bitstamp, Coinbase, etc.).
    //   - Expanded into monthly points (one per month) in src/data/bitcoin.json.
    raw: bitcoinRaw
  },
  berkshire: {
    key: 'berkshire',
    label: 'Berkshire Hathaway (BRK.B)',
    // Data source:
    //   - Approximate BRK.B yearly prices inspired by Yahoo Finance /
    //     other publicly available history (post-split values).
    //   - Expanded into monthly points (one per month) from the mid‑1990s onwards in
    //     src/data/berkshire_brkb.json.
    raw: berkshireRaw
  }
};

// Simple in-memory cache for the current browser session.
// Shape: { [assetKey: string]: NormalizedBar[] }
const assetCache = {};

/**
 * Normalized bar structure used internally by the app.
 *
 * The local JSON files are stored in a minimal schema:
 *   { "date": "YYYY-MM-DD", "close": number }
 *
 * Current datasets contain one row per month.
 *
 * We adapt them here into the richer structure expected by the calculators:
 *
 * {
 *   timestamp: Date,
 *   date: Date,   // alias for compatibility with existing code
 *   year: number,
 *   open: number, // equal to close (we only need price level)
 *   high: number,
 *   low: number,
 *   close: number,
 *   volume: null,
 *   price: number // alias of close, used by chart calculators
 * }
 */
const normalizeStaticSeries = (values) => {
  if (!Array.isArray(values)) return [];

  return values
    .map((item) => {
      const ts = new Date(item.date);
      if (Number.isNaN(ts.getTime())) {
        return null;
      }

      const close = typeof item.close === 'number'
        ? item.close
        : parseFloat(item.close);

      if (Number.isNaN(close)) {
        return null;
      }

      return {
        timestamp: ts,
        date: ts,
        year: ts.getFullYear(),
        open: close,
        high: close,
        low: close,
        close,
        volume: null,
        price: close
      };
    })
    .filter(Boolean)
    // Ensure ascending by time (oldest -> newest)
    .sort((a, b) => a.timestamp - b.timestamp);
};

/**
 * Public API used by the rest of the app to load historical data
 * for a given asset key. Results are cached in memory for the
 * duration of the browser session to avoid unnecessary repeat work.
 *
 * There are NO external API calls here; data is read from local JSON.
 *
 * @param {string} assetKey - One of the keys from ASSETS (e.g. "sp500").
 * @returns {Promise<NormalizedBar[]>}
 */
export const loadAssetData = async (assetKey) => {
  const assetConfig = ASSETS[assetKey];

  if (!assetConfig) {
    throw new Error(`Unknown asset key: ${assetKey}`);
  }

  // Serve from cache if available
  if (assetCache[assetKey] && Array.isArray(assetCache[assetKey])) {
    return assetCache[assetKey];
  }

  const raw = assetConfig.raw || [];
  const normalized = normalizeStaticSeries(raw);
  assetCache[assetKey] = normalized;
  return normalized;
};

/**
 * Convenience helper to get a stable list of assets for UI selectors.
 * Each item contains: { key, label }.
 */
export const getAvailableAssets = () => {
  return Object.values(ASSETS).map((a) => ({
    key: a.key,
    label: a.label
  }));
};
