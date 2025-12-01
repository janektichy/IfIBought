import { useState, useEffect } from 'react';
import { loadAssetData } from '../../services/marketDataService';

/**
 * Hook responsible for loading historical price data for the
 * currently selected asset from the external data provider.
 *
 * Compared to the original CSV-based implementation, this:
 * - Accepts an `assetKey` argument (e.g. "sp500", "gold").
 * - Calls the API-backed `loadAssetData` which returns normalized
 *   bars that are compatible with the existing calculator
 *   (they expose `date`, `year`, and `price` fields).
 * - Exposes an `error` field with a user-friendly message so the
 *   UI can render a nice state instead of crashing.
 */
export const loadChartData = (assetKey) => {
  const [data, setData] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!assetKey) {
      setData([]);
      setAvailableYears([]);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError(null);

    loadAssetData(assetKey)
      .then((parsed) => {
        if (cancelled) return;

        setData(parsed);

        const years = Array.from(
          new Set(parsed.map((entry) => entry.year))
        ).sort((a, b) => a - b);

        setAvailableYears(years);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setData([]);
        setAvailableYears([]);
        setError(err.message || 'Unable to load data for the selected asset.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assetKey]);

  return { data, availableYears, loading, error };
};
