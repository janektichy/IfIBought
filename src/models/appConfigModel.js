const DEFAULT_FILTERS = {
  startYear: '',
  endYear: '',
  amount: '',
  monthlyInvestment: ''
};

const DEFAULT_SCENARIO2_FILTERS = {
  firstYear: '',
  lastYear: '',
  periodLength: 1,
  amount: '',
  monthlyInvestment: '',
  mode: 'profit'
};

// Default asset used when nothing is stored yet. We keep this
// aligned with the original S&P 500 focus of the app.
const DEFAULT_ASSET_KEY = 'sp500';

export const loadAppConfig = () => {
  const raw = sessionStorage.getItem('app-config');
  try {
    const parsed = raw ? JSON.parse(raw) : { filters: { ...DEFAULT_FILTERS } };
    // Ensure assetKey is always present in the config
    if (!parsed.assetKey) {
      parsed.assetKey = DEFAULT_ASSET_KEY;
    }
    return parsed;
  } catch (e) {
    return { filters: { ...DEFAULT_FILTERS }, assetKey: DEFAULT_ASSET_KEY };
  }
};

export const saveAppConfig = (config) => {
  sessionStorage.setItem('app-config', JSON.stringify(config));
};

export const getFilters = () => {
  const config = loadAppConfig();
  return config.filters || { ...DEFAULT_FILTERS };
};

export const setFilters = (newFilters) => {
  const config = loadAppConfig();
  config.filters = newFilters;
  saveAppConfig(config);
};

export const updateFilter = (key, value) => {
  const config = loadAppConfig();
  config.filters = {
    ...config.filters,
    [key]: value
  };
  saveAppConfig(config);
};

export const resetFilters = () => {
  const config = loadAppConfig();
  config.filters = { ...DEFAULT_FILTERS };
  saveAppConfig(config);
};

export const getScenario2Filters = () => {
  const config = loadAppConfig();
  return config.scenario2Filters || { ...DEFAULT_SCENARIO2_FILTERS };
};

export const setScenario2Filters = (newFilters) => {
  const config = loadAppConfig();
  config.scenario2Filters = newFilters;
  saveAppConfig(config);
};

export const updateScenario2Filter = (key, value) => {
  const config = loadAppConfig();
  config.scenario2Filters = {
    ...(config.scenario2Filters || { ...DEFAULT_SCENARIO2_FILTERS }),
    [key]: value
  };
  saveAppConfig(config);
};

export const resetScenario2Filters = () => {
  const config = loadAppConfig();
  config.scenario2Filters = { ...DEFAULT_SCENARIO2_FILTERS };
  saveAppConfig(config);
};

export const getUnit = () => {
  return sessionStorage.getItem('app-unit') || 'USD';
};

// Asset selection helpers ---------------------------------------------

/**
 * Returns the currently selected asset key (e.g. "sp500", "gold").
 * Falls back to a sensible default if nothing has been stored yet.
 */
export const getSelectedAssetKey = () => {
  const config = loadAppConfig();
  return config.assetKey || DEFAULT_ASSET_KEY;
};

/**
 * Persists the selected asset key into the shared app config so that
 * the choice survives page reloads within the current browser session.
 */
export const setSelectedAssetKey = (assetKey) => {
  const config = loadAppConfig();
  config.assetKey = assetKey || DEFAULT_ASSET_KEY;
  saveAppConfig(config);
};
