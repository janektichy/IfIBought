import React, { useState } from 'react';
import '../styles/layout.css';
import Toolbar from '../components/Toolbar';
import FilterForm from '../components/FilterForm';
import OverviewBox from '../components/OverviewBox';
import Chart from '../components/Chart';
import { loadChartData } from '../hooks/chartData/loadChartData';
import { calculateGrowthData } from '../models/chartCalculator';

const Main = () => {
  const { data, availableYears, loading } = loadChartData();

  const [chartData, setChartData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showChartBox, setShowChartBox] = useState(false);
  const [overviewKey, setOverviewKey] = useState(0); // key to retrigger animation

  const handleFilterChange = (e) => {
    e.preventDefault();
    const form = e.target;

    const startYear = parseInt(form.startYear.value);
    const endYear = parseInt(form.endYear.value);
    const amount = parseFloat(form.amount.value);

    if (!startYear || !endYear || isNaN(amount) || endYear <= startYear) {
      alert("Please enter valid filter values.");
      return;
    }

    const { chartData, summary } = calculateGrowthData(data, startYear, endYear, amount);

    setChartData(chartData);
    setSummary(summary);
    setShowChartBox(true);
    setOverviewKey(prev => prev + 1); // force remount for animation
  };

  if (loading) return <p>Loading data...</p>;

  return (
    <>
      <Toolbar />
      <div className="app-container">
        <div className="app-section">
          <FilterForm years={availableYears} onFilterChange={handleFilterChange} />
        </div>

        {showChartBox && (
          <div className="app-section chart-box slide-in">
            <div className="overview-box">
              <OverviewBox key={overviewKey} summary={summary} />
            </div>
            <div className="chart-container">
              <Chart data={chartData} />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Main;
