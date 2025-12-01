const API_BASE_URL = 'https://api.twelvedata.com/time_series';

// Asset keys used across the app. These are stable internal identifiers
// that map to concrete API symbols and metadata.
export const ASSETS = {
  sp500: {
    key: 'sp500',
    label: 'S&P 500',
    symbol: 'SPX',
    // Twelve Data treats this as an index-like symbol
    interval: '1day'
  },
  gold: {
    key: 'gold',
    label: 'Gold',
    // Spot gold vs USD
    symbol: 'XAU/USD',
    interval: '1day'
  },
  silver: {
    key: 'silver',
    label: 'Silver',
    symbol: 'XAG/USD',
    interval: '1day'
  },
  bitcoin: {
    key: 'bitcoin',
    label: 'Bitcoin',
    symbol: 'BTC/USD',
    interval: '1day'
  },
  berkshire: {
    key: 'berkshire',
    label: 'Berkshire Hathaway (BRK.B)',
    // Using BRK.B which is the more commonly traded class
    symbol: 'BRK.B',
    interval: '1day'
  }
};

// Simple in-memory cache for the current browser session.
// Shape: { [assetKey: string]: NormalizedBar[] }
const assetCache = {};

/**
 * Normalized bar structure used internally by the app.
 *
 * {
 *   timestamp: Date,
 *   date: Date,         // alias for compatibility with existing code
 *   year: number,
 *   open: number,
 *   high: number,
 *   low: number,
 *   close: number,
 *   volume: number | null,
 *   price: number       // alias of close, used by existing calculators
 * }
 */
const normalizeTimeSeries = (values) => {
  if (!Array.isArray(values)) return [];

  return values
    .map((item) => {
      const ts = new Date(item.datetime);
      if (Number.isNaN(ts.getTime())) {
        return null;
      }

      const open = parseFloat(item.open);
      const high = parseFloat(item.high);
      const low = parseFloat(item.low);
      const close = parseFloat(item.close);
      const volume = item.volume !== undefined && item.volume !== null
        ? parseFloat(item.volume)
        : null;

      if (
        Number.isNaN(open) ||
        Number.isNaN(high) ||
        Number.isNaN(low) ||
        Number.isNaN(close)
      ) {
        return null;
      }

      return {
        timestamp: ts,
        date: ts,
        year: ts.getFullYear(),
        open,
        high,
        low,
        close,
        volume: Number.isNaN(volume) ? null : volume,
        // "price" is what the existing calculator expects
        price: close
      };
    })
    .filter(Boolean)
    // Ensure ascending by time (oldest -> newest)
    .sort((a, b) => a.timestamp - b.timestamp);
};

/**
 * Fetch raw time series data from Twelve Data for a single asset.
 * This function does not cache; callers should typically use loadAssetData().
 */
const fetchFromApi = async (assetConfig) => {
  const apiKey = import.meta.env.VITE_TWELVE_DATA_KEY;

  if (!apiKey) {
    throw new Error('Missing Twelve Data API key (VITE_TWELVE_DATA_KEY).');
  }

  const params = new URLSearchParams({
    symbol: assetConfig.symbol,
    interval: assetConfig.interval || '1day',
    outputsize: '5000', // max available history on many plans
    order: 'asc',
    apikey: apiKey
  });

  const url = `${API_BASE_URL}?${params.toString()}`;

  let response;
  try {
    response = await fetch(url);
  } catch (err) {
    throw new Error(`Network error while loading data for ${assetConfig.label}.`);
  }

  if (!response.ok) {
    throw new Error(`API responded with status ${response.status} for ${assetConfig.label}.`);
  }

  let json;
  try {
    json = await response.json();
  } catch (err) {
    throw new Error('Unable to parse API response.');
  }

  if (json.status === 'error') {
    // Typical Twelve Data error structure
    const message = json.message || 'Unknown API error.';
    throw new Error(`Data provider error for ${assetConfig.label}: ${message}`);
  }

  if (!json.values || !Array.isArray(json.values)) {
    throw new Error('Unexpected data format received from API.');
  }

  return normalizeTimeSeries(json.values);
};

/**
 * Public API used by the rest of the app to load historical data
 * for a given asset key. Results are cached in memory for the
 * duration of the browser session to avoid unnecessary repeat calls
 * when the user switches back and forth between assets.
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

  const data = await fetchFromApi(assetConfig);
  assetCache[assetKey] = data;
  return data;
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