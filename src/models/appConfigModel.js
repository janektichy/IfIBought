const DEFAULT_FILTERS = {
  startYear: '',
  endYear: '',
  amount: '',
  monthlyInvestment: ''
};

export const loadAppConfig = () => {
  const raw = sessionStorage.getItem('app-config');
  try {
    return raw ? JSON.parse(raw) : { filters: { ...DEFAULT_FILTERS } };
  } catch (e) {
    return { filters: { ...DEFAULT_FILTERS } };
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

export const getUnit = () => {
  return sessionStorage.getItem('app-unit') || 'USD';
};
