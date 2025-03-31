import React from 'react';
import { useTranslation } from 'react-i18next';
import { getUnit } from '../models/appConfigModel';

const FilterForm = ({
  years,
  onFilterChange,
  defaultFilters,
  onFilterUpdate,
  onResetFilters
}) => {
  const { t } = useTranslation();
  const unit = getUnit();

  return (
    <form className="filter-form" onSubmit={onFilterChange}>
      <div className="filter-section">
        <div className="filter-header">
          <h3 className="filter-title">{t('filters.section1')}</h3>
          <button
            type="button"
            className="reset-btn"
            onClick={onResetFilters}
            title={t('filters.reset')}
          >
            {t('filters.reset')}
          </button>
        </div>

        <div className="filter-row">
          <label>
            {t('filters.startYear')}:
            <select
              name="startYear"
              value={defaultFilters.startYear || ''}
              onChange={(e) => onFilterUpdate('startYear', e.target.value)}
            >
              <option value="" disabled>{t('filters.startYear')}</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>

          <label>
            {t('filters.endYear')}:
            <select
              name="endYear"
              value={defaultFilters.endYear || ''}
              onChange={(e) => onFilterUpdate('endYear', e.target.value)}
            >
              <option value="" disabled>{t('filters.endYear')}</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>

          <label>
            {t('filters.amount')}:
            <input
              type="number"
              name="amount"
              min="0"
              placeholder={unit}
              value={defaultFilters.amount || ''}
              onChange={(e) => onFilterUpdate('amount', e.target.value)}
            />
          </label>

          <label>
            {t('filters.monthlyInvestment')}:
            <input
              type="number"
              name="monthlyInvestment"
              min="0"
              placeholder={unit}
              value={defaultFilters.monthlyInvestment || ''}
              onChange={(e) => onFilterUpdate('monthlyInvestment', e.target.value)}
            />
          </label>

          <button type="submit" className="filter-btn">
            {t('filters.apply')}
          </button>
        </div>
      </div>

      <hr />

      <div className="filter-section">
        <h3 className="filter-title">{t('filters.section2')}</h3>
        <div className="filter-row">
          <label>Label A: <input type="text" disabled /></label>
          <label>Label B: <input type="text" disabled /></label>
          <label>Label C: <input type="text" disabled /></label>
          <button className="filter-btn" disabled>{t('filters.apply')}</button>
        </div>
      </div>
    </form>
  );
};

export default FilterForm;
