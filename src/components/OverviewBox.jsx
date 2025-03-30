import React from 'react';

const OverviewBox = ({ summary }) => {
  if (!summary) {
    return <p style={{ opacity: 0.6 }}>No data selected</p>;
  }

  const {
    startYear,
    endYear,
    initialAmount,
    finalAmount,
    averageYearGrowth,
    totalGrowthPercent,
  } = summary;

  return (
    <>
      <div className="overview-item">
        <span>Start Year:</span>
        <span>{startYear}</span>
      </div>
      <div className="overview-item">
        <span>End Year:</span>
        <span>{endYear}</span>
      </div>
      <div className="overview-item">
        <span>Initial Amount:</span>
        <span>${initialAmount.toLocaleString()}</span>
      </div>
      <div className="overview-item">
        <span>Final Amount:</span>
        <span className="green">${finalAmount.toLocaleString()}</span>
      </div>
      <div className="overview-item">
        <span>Avg Yearly Growth:</span>
        <span className={averageYearGrowth >= 0 ? 'green' : 'red'}>
          {averageYearGrowth}%
        </span>
      </div>
      <div className="overview-item">
        <span>Total Growth:</span>
        <span className={totalGrowthPercent >= 0 ? 'green' : 'red'}>
          {totalGrowthPercent}%
        </span>
      </div>
    </>
  );
};

export default OverviewBox;
