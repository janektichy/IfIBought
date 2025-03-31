import React, { useEffect, useState } from 'react';
import '../i18n';
import '../styles/layout.css';
import Toolbar from '../components/Toolbar';
import FilterForm from '../components/FilterForm';
import OverviewBox from '../components/OverviewBox';
import Chart from '../components/Chart';
import { loadChartData } from '../hooks/chartData/loadChartData';
import { calculateGrowthData } from '../models/ChartCalculator';
import {
  loadAppConfig,
  getFilters,
  setFilters,
  updateFilter,
  resetFilters,
  getUnit
} from '../models/appConfigModel';

const Main = () => {
  const { data, availableYears, loading } = loadChartData();

  const [chartData, setChartData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showChartBox, setShowChartBox] = useState(false);
  const [filterState, setFilterState] = useState(getFilters());
  const [unitVersion, setUnitVersion] = useState(0);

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

    if (isValid) {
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
    }
  }, [data, availableYears]);

  const handleFilterChange = (e) => {
    e.preventDefault();
    const form = e.target;

    const startYear = parseInt(form.startYear.value);
    const endYear = parseInt(form.endYear.value);
    const amount = parseFloat(form.amount.value);
    const monthlyInvestment = parseFloat(form.monthlyInvestment.value);

    if (!startYear || !endYear || endYear <= startYear || (isNaN(amount) && isNaN(monthlyInvestment))) {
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

  const handleUnitChange = () => {
    setUnitVersion(prev => prev + 1);
  };

  return (
    <>
      <Toolbar onUnitChange={handleUnitChange} />
      <div className="app-container">
        <div className="app-section">
          <FilterForm
            years={availableYears}
            onFilterChange={handleFilterChange}
            defaultFilters={filterState}
            onFilterUpdate={handleFilterUpdate}
            onResetFilters={handleResetFilters}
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
      </div>
    </>
  );
};

export default Main;
