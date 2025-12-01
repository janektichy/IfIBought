import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import '../i18n';
import '../styles/layout.css';
import Toolbar from '../components/Toolbar';
import FilterForm from '../components/FilterForm';
import OverviewBox from '../components/OverviewBox';
import Chart from '../components/Chart';
import ScenarioWindowResult from '../components/ScenarioWindowResult';
import { loadChartData } from '../hooks/chartData/loadChartData';
import { calculateGrowthData, calculateBestWindows } from '../models/ChartCalculator';
import {
  loadAppConfig,
  getFilters,
  setFilters,
  updateFilter,
  resetFilters,
  getScenario2Filters,
  setScenario2Filters,
  updateScenario2Filter,
  resetScenario2Filters,
  getSelectedAssetKey,
  setSelectedAssetKey
} from '../models/appConfigModel';
import { getAvailableAssets } from '../services/marketDataService';

const Main = () => {
  const { t } = useTranslation();

  // Asset selection state is persisted via appConfigModel
  const [selectedAsset, setSelectedAsset] = useState(getSelectedAssetKey());
  const availableAssets = getAvailableAssets();

  // Load chart data for the currently selected asset
  const { data, availableYears, loading, error } = loadChartData(selectedAsset);

  const [chartData, setChartData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showChartBox, setShowChartBox] = useState(false);
  const [filterState, setFilterState] = useState(getFilters());
  const [scenario2State, setScenario2State] = useState(getScenario2Filters());
  const [scenario2Results, setScenario2Results] = useState([]);
  const [scenario2Loading, setScenario2Loading] = useState(false);
  const [unitVersion, setUnitVersion] = useState(0);

  // Whenever data for the current asset is (re)loaded, attempt to
  // restore saved filters and precompute the main chart if valid.
  useEffect(() => {
    const saved = loadAppConfig();
    const { startYear, endYear, amount, monthlyInvestment } = saved.filters;

    const start = parseInt(startYear);
    const end = parseInt(endYear);
    const money = parseFloat(amount);
    const monthly = parseFloat(monthlyInvestment);

    const isValid =
      start &&
      end &&
      end > start &&
      availableYears.includes(start) &&
      availableYears.includes(end) &&
      (!isNaN(money) || !isNaN(monthly));

    setFilterState({ startYear, endYear, amount, monthlyInvestment });

    if (isValid && data && data.length > 0) {
      const { chartData, summary } = calculateGrowthData(
        data,
        start,
        end,
        isNaN(money) ? 0 : money,
        isNaN(monthly) ? 0 : monthly
      );
      setChartData(chartData);
      setSummary(summary);
      setShowChartBox(true);
    } else {
      // If filters are not valid for the freshly loaded asset data,
      // hide the chart until the user runs a new simulation.
      setShowChartBox(false);
      setChartData([]);
      setSummary(null);
    }

    // initialize scenario 2 state from config if needed
    setScenario2State(getScenario2Filters());
  }, [data, availableYears]);

  // Triggered when the user selects a different asset from the top filter row.
  // This updates the persisted config and causes loadChartData(selectedAsset)
  // to fetch data for the new asset.
  const handleAssetChange = (e) => {
    const newKey = e.target.value;
    setSelectedAsset(newKey);
    setSelectedAssetKey(newKey);

    // When switching assets, clear existing chart/summary until
    // new data and filters are applied for the new dataset.
    setShowChartBox(false);
    setChartData([]);
    setSummary(null);
    setScenario2Results([]);
  };

  const handleFilterChange = (e) => {
    e.preventDefault();
    const form = e.target;

    const startYear = parseInt(form.startYear.value);
    const endYear = parseInt(form.endYear.value);
    const amount = parseFloat(form.amount.value);
    const monthlyInvestment = parseFloat(form.monthlyInvestment.value);

    if (!startYear || !endYear || endYear <= startYear || (isNaN(amount) && isNaN(monthlyInvestment))) {
      // TODO: replace alert with nicer UI message reusing existing patterns if added later
      alert("Please enter valid filter values.");
      return;
    }

    setFilters({ startYear, endYear, amount, monthlyInvestment });
    setFilterState({ startYear, endYear, amount, monthlyInvestment });

    const { chartData, summary } = calculateGrowthData(
      data,
      startYear,
      endYear,
      isNaN(amount) ? 0 : amount,
      isNaN(monthlyInvestment) ? 0 : monthlyInvestment
    );
    setChartData(chartData);
    setSummary(summary);
    setShowChartBox(true);
  };

  const handleFilterUpdate = (key, value) => {
    updateFilter(key, value);
    setFilterState(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    resetFilters();
    setFilterState({ startYear: '', endYear: '', amount: '', monthlyInvestment: '' });

    const box = document.querySelector('.chart-box');
    if (box) {
      box.classList.add('fade-out');
      setTimeout(() => {
        setShowChartBox(false);
        setChartData([]);
        setSummary(null);
      }, 300);
    } else {
      setShowChartBox(false);
    }
  };

  const handleScenario2Update = (key, value) => {
    updateScenario2Filter(key, value);
    setScenario2State(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleScenario2Reset = () => {
    resetScenario2Filters();
    const defaults = getScenario2Filters();
    setScenario2State(defaults);
    setScenario2Results([]);
  };

  const handleScenario2Submit = () => {
    if (!data || !data.length) {
      return;
    }

    const firstYear = Number(scenario2State.firstYear);
    const lastYear = Number(scenario2State.lastYear);
    const periodLength = Number(scenario2State.periodLength) || 1;
    const amount = parseFloat(scenario2State.amount);
    const monthlyInvestment = parseFloat(scenario2State.monthlyInvestment);
    const mode = scenario2State.mode || 'profit';

    const yearsValid =
      firstYear &&
      lastYear &&
      lastYear >= firstYear &&
      availableYears.includes(firstYear) &&
      availableYears.includes(lastYear);

    if (!yearsValid) {
      // keep aligned with existing simple validation UX
      alert(t('scenario2.validationYearRange'));
      return;
    }

    const maxPossibleLength = lastYear - firstYear + 1;
    if (periodLength < 1 || periodLength > maxPossibleLength) {
      alert(t('scenario2.validationPeriodLength'));
      return;
    }

    if (isNaN(amount) && isNaN(monthlyInvestment)) {
      alert(t('scenario2.validationInvestments'));
      return;
    }

    const normalizedFilters = {
      firstYear,
      lastYear,
      periodLength,
      amount: isNaN(amount) ? '' : amount,
      monthlyInvestment: isNaN(monthlyInvestment) ? '' : monthlyInvestment,
      mode
    };
    setScenario2Filters(normalizedFilters);
    setScenario2State(normalizedFilters);

    setScenario2Loading(true);
    // yield to UI thread
    setTimeout(() => {
      const windows = calculateBestWindows(
        data,
        firstYear,
        lastYear,
        periodLength,
        isNaN(amount) ? 0 : amount,
        isNaN(monthlyInvestment) ? 0 : monthlyInvestment,
        mode
      );
      setScenario2Results(windows);
      setScenario2Loading(false);
    }, 0);
  };

  const handleUnitChange = () => {
    setUnitVersion(prev => prev + 1);
  };

  const renderAssetSelector = () => (
    <div className="asset-filter-row">
      <label>
        {t('assets.label')}:
        <select
          value={selectedAsset}
          onChange={handleAssetChange}
        >
          {availableAssets.map((asset) => (
            <option key={asset.key} value={asset.key}>
              {asset.label}
            </option>
          ))}
        </select>
      </label>
      {loading && (
        <span className="asset-filter-status">
          {t('assets.loading')}
        </span>
      )}
      {!loading && error && (
        <span className="asset-filter-status asset-filter-error">
          {t('assets.errorGeneric')}
        </span>
      )}
    </div>
  );

  return (
    <>
      <Toolbar onUnitChange={handleUnitChange} />
      <div className="app-container">
        <div className="app-section">
          {renderAssetSelector()}
        </div>

        <div className="app-section">
          <FilterForm
            years={availableYears}
            onFilterChange={handleFilterChange}
            defaultFilters={filterState}
            onFilterUpdate={handleFilterUpdate}
            onResetFilters={handleResetFilters}
            scenario2Filters={scenario2State}
            onScenario2Update={handleScenario2Update}
            onScenario2Submit={handleScenario2Submit}
            onScenario2Reset={handleScenario2Reset}
          />
        </div>

        {showChartBox && (
          <div className="app-section chart-box slide-in">
            <div className="overview-box">
              <OverviewBox summary={summary} key={`overview-${unitVersion}`} />
            </div>
            <div className="chart-container">
              <Chart data={chartData} key={`chart-${unitVersion}`} />
            </div>
          </div>
        )}

        {(scenario2Results.length > 0 || scenario2Loading) && (
          <div className="app-section scenario2-results-section">
            {scenario2Loading && (
              <p style={{ opacity: 0.7 }}>{t('scenario2.loading')}</p>
            )}
            {!scenario2Loading && scenario2Results.length === 0 && (
              <p style={{ opacity: 0.7 }}>{t('scenario2.noResults')}</p>
            )}
            {!scenario2Loading &&
              scenario2Results.length > 0 &&
              scenario2Results.map((item, index) => (
                <ScenarioWindowResult
                  key={`${item.summary.startYear}-${item.summary.endYear}-${index}-${unitVersion}`}
                  index={index}
                  summary={item.summary}
                  chartData={item.chartData}
                />
              ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Main;
