import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import OverviewBox from './OverviewBox';
import Chart from './Chart';

const ScenarioWindowResult = ({ index, summary, chartData }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const overviewRef = useRef(null);
  const [overviewHeight, setOverviewHeight] = useState(null);
  const [chartReplayVersion, setChartReplayVersion] = useState(0);

  useEffect(() => {
    if (!summary) {
      return;
    }
    setChartReplayVersion((prev) => prev + 1);
  }, [summary]);

  useEffect(() => {
    if (!expanded || !overviewRef.current) {
      return;
    }

    const element = overviewRef.current;
    const updateHeight = () => {
      const nextHeight = element.offsetHeight;
      setOverviewHeight((prev) => (prev === nextHeight ? prev : nextHeight));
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
  }, [expanded, summary]);

  const {
    startYear,
    endYear,
    totalGrowthPercent
  } = summary || {};

  useEffect(() => {
    if (!expanded) {
      setOverviewHeight(null);
    }
  }, [expanded]);

  useEffect(() => {
    if (expanded) {
      setChartReplayVersion((prev) => prev + 1);
    }
  }, [expanded]);

  if (!summary) {
    return null;
  }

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
          <div className="chart-box-content scenario-window-content">
            <div
              className="chart-container main-chart-container scenario-window-chart"
              style={overviewHeight ? { height: `${overviewHeight}px` } : undefined}
            >
              {overviewHeight && (
                <Chart data={chartData} key={`scenario-chart-${index}-${chartReplayVersion}`} />
              )}
            </div>
            <div className="overview-box chart-side-overview scenario-window-overview" ref={overviewRef}>
              <OverviewBox summary={summary} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioWindowResult;
