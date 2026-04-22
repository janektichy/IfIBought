import React from 'react';
import { useTranslation } from 'react-i18next';
import { getUnit } from '../models/appConfigModel';

const OverviewBox = ({ summary }) => {
  const { t } = useTranslation();
  const unit = getUnit();

  if (!summary) {
    return <p style={{ opacity: 0.6 }}>{t('messages.noData')}</p>;
  }

  const {
    startYear,
    endYear,
    initialAmount,
    finalAmount,
    averageYearGrowth,
    totalGrowthPercent
  } = summary;

  return (
    <>
      <div className="overview-item">
        <span>{t('overview.startYear')}:</span>
        <span>{startYear}</span>
      </div>
      <div className="overview-item">
        <span>{t('overview.endYear')}:</span>
        <span>{endYear}</span>
      </div>
      <div className="overview-item">
        <span>{t('overview.invested')}:</span>
        <span>{initialAmount.toLocaleString()} {unit}</span>
      </div>
      <div className="overview-item">
        <span>{t('overview.finalAmount')}:</span>
        <span className={finalAmount >= initialAmount ? 'green' : 'red'}>
          {finalAmount.toLocaleString()} {unit}
        </span>
      </div>
      <div className="overview-item">
        <span>{t('overview.avgGrowth')}:</span>
        <span className={averageYearGrowth >= 0 ? 'green' : 'red'}>
          {averageYearGrowth.toFixed(2)}%
        </span>
      </div>
      <div className="overview-item">
        <span>{t('overview.totalGrowth')}:</span>
        <span className={totalGrowthPercent >= 0 ? 'green' : 'red'}>
          {totalGrowthPercent.toFixed(2)}%
        </span>
      </div>
    </>
  );
};

export default OverviewBox;
