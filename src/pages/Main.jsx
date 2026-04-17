import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import '../i18n';
import '../styles/layout.css';
import Toolbar from '../components/Toolbar';
import FilterForm from '../components/FilterForm';
import OverviewBox from '../components/OverviewBox';
import Chart from '../components/Chart';
import ScenarioWindowResult from '../components/ScenarioWindowResult';
import { useLoadChartData } from '../hooks/chartData/loadChartData';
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
  const { data, availableYears, loading, error, resolvedAssetKey } = useLoadChartData(selectedAsset);

  const [chartData, setChartData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showChartBox, setShowChartBox] = useState(false);
  const [filterState, setFilterState] = useState(getFilters());
  const [scenario2State, setScenario2State] = useState(getScenario2Filters());
  const [scenario2Results, setScenario2Results] = useState([]);
  const [scenario2Loading, setScenario2Loading] = useState(false);
  const [unitVersion, setUnitVersion] = useState(0);
  const [mainChartRenderVersion, setMainChartRenderVersion] = useState(0);
  const [isPrimaryApplying, setIsPrimaryApplying] = useState(false);
  const [isScenario2Applying, setIsScenario2Applying] = useState(false);
  const [pendingAssetYearResetForAsset, setPendingAssetYearResetForAsset] = useState(null);
  const [isAssetSelectionCollapsed, setIsAssetSelectionCollapsed] = useState(false);

  const primaryApplyTimerRef = useRef(null);
  const scenario2ApplyTimerRef = useRef(null);
  const skipAutoComputeOnceRef = useRef(false);
  const mainOverviewRef = useRef(null);
  const [mainOverviewHeight, setMainOverviewHeight] = useState(null);

  useEffect(() => {
    return () => {
      if (primaryApplyTimerRef.current) {
        clearTimeout(primaryApplyTimerRef.current);
      }
      if (scenario2ApplyTimerRef.current) {
        clearTimeout(scenario2ApplyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!showChartBox || !mainOverviewRef.current) {
      return;
    }

    const element = mainOverviewRef.current;
    const updateHeight = () => {
      const nextHeight = element.offsetHeight;
      setMainOverviewHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    };

    updateHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(() => {
        updateHeight();
      });
      resizeObserver.observe(element);

      return () => {
        resizeObserver.disconnect();
      };
    }

    window.addEventListener('resize', updateHeight);
    return () => {
      window.removeEventListener('resize', updateHeight);
    };
  }, [showChartBox, summary, unitVersion, mainChartRenderVersion]);

  // Whenever data for the current asset is (re)loaded, attempt to
  // restore saved filters and precompute the main chart if valid.
  useEffect(() => {
    const saved = loadAppConfig();
    const { startYear, endYear, amount, monthlyInvestment } = saved.filters;

    if (pendingAssetYearResetForAsset && pendingAssetYearResetForAsset === resolvedAssetKey && availableYears.length > 0) {
      const minYear = Math.min(...availableYears);
      const maxYear = Math.max(...availableYears);

      const nextMainFilters = {
        ...saved.filters,
        startYear: minYear,
        endYear: maxYear
      };
      const nextScenario2Filters = {
        ...getScenario2Filters(),
        firstYear: minYear,
        lastYear: maxYear
      };

      setFilters(nextMainFilters);
      setScenario2Filters(nextScenario2Filters);

      setFilterState(nextMainFilters);
      setScenario2State(nextScenario2Filters);

      // Keep outputs cleared after asset change until user explicitly applies.
      skipAutoComputeOnceRef.current = true;
      setPendingAssetYearResetForAsset(null);
      return;
    }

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

    const shouldSkipAutoCompute = skipAutoComputeOnceRef.current;
    if (shouldSkipAutoCompute) {
      skipAutoComputeOnceRef.current = false;
    }

    if (!shouldSkipAutoCompute && isValid && data && data.length > 0) {
      const { chartData, summary } = calculateGrowthData(
        data,
        start,
        end,
        isNaN(money) ? 0 : money,
        isNaN(monthly) ? 0 : monthly
      );
      setChartData(chartData);
      setSummary(summary);
      setMainOverviewHeight(null);
      setShowChartBox(true);
    } else {
      // If filters are not valid for the freshly loaded asset data,
      // hide the chart until the user runs a new simulation.
      setShowChartBox(false);
      setChartData([]);
      setSummary(null);
      setMainOverviewHeight(null);
    }

    // initialize scenario 2 state from config if needed
    setScenario2State(getScenario2Filters());
  }, [data, availableYears, pendingAssetYearResetForAsset, resolvedAssetKey]);

  // Triggered when the user selects a different asset from the top filter row.
  // This updates the persisted config and causes loadChartData(selectedAsset)
  // to fetch data for the new asset.
  const handleAssetChange = (e) => {
    const newKey = e.target.value;

    if (primaryApplyTimerRef.current) {
      clearTimeout(primaryApplyTimerRef.current);
      primaryApplyTimerRef.current = null;
    }
    if (scenario2ApplyTimerRef.current) {
      clearTimeout(scenario2ApplyTimerRef.current);
      scenario2ApplyTimerRef.current = null;
    }

    setSelectedAsset(newKey);
    setSelectedAssetKey(newKey);
    setPendingAssetYearResetForAsset(newKey);
    setIsPrimaryApplying(false);
    setIsScenario2Applying(false);
    setScenario2Loading(false);

    // When switching assets, clear existing chart/summary until
    // new data and filters are applied for the new dataset.
    setShowChartBox(false);
    setChartData([]);
    setSummary(null);
    setMainOverviewHeight(null);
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

    if (scenario2ApplyTimerRef.current) {
      clearTimeout(scenario2ApplyTimerRef.current);
      scenario2ApplyTimerRef.current = null;
    }
    setScenario2Loading(false);
    setIsScenario2Applying(false);
    setScenario2Results([]);

    if (primaryApplyTimerRef.current) {
      clearTimeout(primaryApplyTimerRef.current);
      primaryApplyTimerRef.current = null;
    }

    setIsPrimaryApplying(true);
    const applyStartTime = Date.now();

    setFilters({ startYear, endYear, amount, monthlyInvestment });
    setFilterState({ startYear, endYear, amount, monthlyInvestment });

    const { chartData, summary } = calculateGrowthData(
      data,
      startYear,
      endYear,
      isNaN(amount) ? 0 : amount,
      isNaN(monthlyInvestment) ? 0 : monthlyInvestment
    );

    const elapsed = Date.now() - applyStartTime;
    const remainingDelay = Math.max(1000 - elapsed, 0);
    primaryApplyTimerRef.current = setTimeout(() => {
      setChartData(chartData);
      setSummary(summary);
      setMainOverviewHeight(null);
      setShowChartBox(true);
      setMainChartRenderVersion((prev) => prev + 1);
      setIsPrimaryApplying(false);
      primaryApplyTimerRef.current = null;
    }, remainingDelay);
  };

  const handleFilterUpdate = (key, value) => {
    updateFilter(key, value);
    setFilterState(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    if (primaryApplyTimerRef.current) {
      clearTimeout(primaryApplyTimerRef.current);
      primaryApplyTimerRef.current = null;
    }
    setIsPrimaryApplying(false);

    resetFilters();
    setFilterState({ startYear: '', endYear: '', amount: '', monthlyInvestment: '' });

    const box = document.querySelector('.chart-box');
    if (box) {
      box.classList.add('fade-out');
      setTimeout(() => {
        setShowChartBox(false);
        setChartData([]);
        setSummary(null);
        setMainOverviewHeight(null);
      }, 300);
    } else {
      setShowChartBox(false);
      setMainOverviewHeight(null);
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
    if (scenario2ApplyTimerRef.current) {
      clearTimeout(scenario2ApplyTimerRef.current);
      scenario2ApplyTimerRef.current = null;
    }
    setIsScenario2Applying(false);
    setScenario2Loading(false);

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

    if (primaryApplyTimerRef.current) {
      clearTimeout(primaryApplyTimerRef.current);
      primaryApplyTimerRef.current = null;
    }
    setIsPrimaryApplying(false);
    setShowChartBox(false);
    setChartData([]);
    setSummary(null);
    setMainOverviewHeight(null);

    if (scenario2ApplyTimerRef.current) {
      clearTimeout(scenario2ApplyTimerRef.current);
      scenario2ApplyTimerRef.current = null;
    }

    const applyStartTime = Date.now();
    setIsScenario2Applying(true);
    setScenario2Loading(true);
    setScenario2Results([]);

    const windows = calculateBestWindows(
      data,
      firstYear,
      lastYear,
      periodLength,
      isNaN(amount) ? 0 : amount,
      isNaN(monthlyInvestment) ? 0 : monthlyInvestment,
      mode
    );

    const elapsed = Date.now() - applyStartTime;
    const remainingDelay = Math.max(1000 - elapsed, 0);
    scenario2ApplyTimerRef.current = setTimeout(() => {
      setScenario2Results(windows);
      setScenario2Loading(false);
      setIsScenario2Applying(false);
      scenario2ApplyTimerRef.current = null;
    }, remainingDelay);
  };

  const handleUnitChange = () => {
    setUnitVersion(prev => prev + 1);
  };

  const renderAssetSelector = () => (
    <section className="app-section collapsible-panel">
      <div className="panel-header">
        <h3 className="filter-title">{t('assets.selectionTitle')}</h3>
        <button
          type="button"
          className="filter-collapse-btn"
          aria-expanded={!isAssetSelectionCollapsed}
          aria-controls="asset-selection-content"
          onClick={() => setIsAssetSelectionCollapsed((prev) => !prev)}
        >
          {isAssetSelectionCollapsed ? t('filters.expandSection') : t('filters.collapseSection')}
        </button>
      </div>

      {!isAssetSelectionCollapsed && (
        <div id="asset-selection-content" className="panel-content">
          <div className="asset-filter-row">
            <label className="asset-filter-label">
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
        </div>
      )}
    </section>
  );

  return (
    <>
      <Toolbar onUnitChange={handleUnitChange} />
      <div className="app-container">
        {renderAssetSelector()}

        <FilterForm
          years={availableYears}
          onFilterChange={handleFilterChange}
          defaultFilters={filterState}
          onFilterUpdate={handleFilterUpdate}
          onResetFilters={handleResetFilters}
          isPrimaryApplying={isPrimaryApplying}
          scenario2Filters={scenario2State}
          onScenario2Update={handleScenario2Update}
          onScenario2Submit={handleScenario2Submit}
          onScenario2Reset={handleScenario2Reset}
          isScenario2Applying={isScenario2Applying}
        />

        {showChartBox && (
          <div className="app-section chart-box slide-in">
            <div className="chart-box-content">
              <div
                className="chart-container main-chart-container"
                style={mainOverviewHeight ? { height: `${mainOverviewHeight}px` } : undefined}
              >
                {mainOverviewHeight && (
                  <Chart data={chartData} key={`chart-${unitVersion}-${mainChartRenderVersion}`} />
                )}
              </div>
              <div className="overview-box chart-side-overview" ref={mainOverviewRef}>
                <OverviewBox summary={summary} key={`overview-${unitVersion}`} />
              </div>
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
