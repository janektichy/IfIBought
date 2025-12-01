import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import OverviewBox from './OverviewBox';
import Chart from './Chart';

const ScenarioWindowResult = ({ index, summary, chartData }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (!summary) {
    return null;
  }

  const {
    startYear,
    endYear,
    totalGrowthPercent
  } = summary;

  const toggleExpanded = () => setExpanded((prev) => !prev);

  return (
    <div className="scenario-window-item">
      <button
        type="button"
        className="scenario-window-header"
        onClick={toggleExpanded}
        aria-expanded={expanded}
      >
        <span className="scenario-window-rank">
          #{index + 1}
        </span>

        <span className="scenario-window-range">
          {startYear} – {endYear}
        </span>

        <span className="scenario-window-summary">
          {t('overview.totalGrowth')}:{' '}
          <span className={totalGrowthPercent >= 0 ? 'green' : 'red'}>
            {totalGrowthPercent.toFixed(2)}%
          </span>
        </span>

        <span className="scenario-window-toggle">
          {expanded ? t('scenario2.collapse') : t('scenario2.expand')}
        </span>
      </button>

      {expanded && (
        <div className="scenario-window-body">
          <div className="overview-box scenario-window-overview">
            <OverviewBox summary={summary} />
          </div>
          <div className="chart-container scenario-window-chart">
            <Chart data={chartData} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioWindowResult;