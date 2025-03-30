import { useState, useEffect } from 'react';
import { loadSP500Data } from '../../services/dataService';

export const loadChartData = () => {
  const [data, setData] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSP500Data().then(parsed => {
      setData(parsed);

      const years = Array.from(
        new Set(parsed.map(entry => entry.year))
      ).sort((a, b) => a - b);

      setAvailableYears(years);
      setLoading(false);
    });
  }, []);

  return { data, availableYears, loading };
};
