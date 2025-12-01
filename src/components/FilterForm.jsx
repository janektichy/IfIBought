import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getUnit } from '../models/appConfigModel';

const FilterForm = ({
  years,
  onFilterChange,
  defaultFilters,
  onFilterUpdate,
  onResetFilters,
  scenario2Filters,
  onScenario2Update,
  onScenario2Submit,
  onScenario2Reset
}) => {
  const { t } = useTranslation();
  const unit = getUnit();

  const [openHelp, setOpenHelp] = useState(null);
  const formRef = useRef(null);

  const handleScenario2Submit = (e) => {
    e.preventDefault();
    onScenario2Submit?.();
  };

  const toggleHelp = (id) => {
    setOpenHelp((prev) => (prev === id ? null : id));
  };

  // Close popovers when clicking outside the title groups
  useEffect(() => {
    if (!openHelp) return;

    const handleClickOutside = (event) => {
      if (!formRef.current) return;

      const titleGroups = formRef.current.querySelectorAll('.filter-title-group');
      const clickedInsideTitleGroup = Array.from(titleGroups).some((el) =>
        el.contains(event.target)
      );

      if (!clickedInsideTitleGroup) {
        setOpenHelp(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openHelp]);

  const minYear = years.length ? Math.min(...years) : '';
  const maxYear = years.length ? Math.max(...years) : '';

  return (
    <form ref={formRef} className="filter-form" onSubmit={onFilterChange}>
      <div className="filter-section">
        <div className="filter-header">
          <div className="filter-title-group">
            <h3 className="filter-title">{t('filters.section1')}</h3>
            <button
              type="button"
              className="filter-info-btn"
              onClick={() => toggleHelp('primary')}
              title={t('filters.section1Help')}
            >
              !
            </button>
            {openHelp === 'primary' && (
              <div className="filter-info-popover">
                {t('filters.section1Help')}
              </div>
            )}
          </div>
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
        <div className="filter-header">
          <div className="filter-title-group">
            <h3 className="filter-title">{t('scenario2.title')}</h3>
            <button
              type="button"
              className="filter-info-btn"
              onClick={() => toggleHelp('scenario2')}
              title={t('filters.section2Help')}
            >
              !
            </button>
            {openHelp === 'scenario2' && (
              <div className="filter-info-popover">
                {t('filters.section2Help')}
              </div>
            )}
          </div>
          <button
            type="button"
            className="reset-btn"
            onClick={onScenario2Reset}
            title={t('filters.reset')}
          >
            {t('filters.reset')}
          </button>
        </div>

        <div className="filter-row scenario2-row">
          <label>
            {t('scenario2.firstYear')}:
            <select
              name="scenario2-firstYear"
              value={scenario2Filters.firstYear || ''}
              onChange={(e) => onScenario2Update('firstYear', e.target.value)}
            >
              <option value="" disabled>{t('filters.startYear')}</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>

          <label>
            {t('scenario2.lastYear')}:
            <select
              name="scenario2-lastYear"
              value={scenario2Filters.lastYear || ''}
              onChange={(e) => onScenario2Update('lastYear', e.target.value)}
            >
              <option value="" disabled>{t('filters.endYear')}</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>

          <label>
            {t('scenario2.periodLength')}:
            <input
              type="number"
              name="scenario2-periodLength"
              min="1"
              max={
                scenario2Filters.firstYear && scenario2Filters.lastYear
                  ? Number(scenario2Filters.lastYear) - Number(scenario2Filters.firstYear) + 1
                  : years.length
              }
              value={scenario2Filters.periodLength ?? 1}
              onChange={(e) =>
                onScenario2Update('periodLength', Number(e.target.value) || 1)
              }
            />
          </label>

          <label>
            {t('filters.amount')}:
            <input
              type="number"
              name="scenario2-amount"
              min="0"
              placeholder={unit}
              value={scenario2Filters.amount || ''}
              onChange={(e) => onScenario2Update('amount', e.target.value)}
            />
          </label>

          <label>
            {t('filters.monthlyInvestment')}:
            <input
              type="number"
              name="scenario2-monthlyInvestment"
              min="0"
              placeholder={unit}
              value={scenario2Filters.monthlyInvestment || ''}
              onChange={(e) => onScenario2Update('monthlyInvestment', e.target.value)}
            />
          </label>

          <label className="scenario2-toggle">
            {t('scenario2.modeLabel')}:
            <div className="scenario2-toggle-inner">
              <button
                type="button"
                className={
                  scenario2Filters.mode === 'profit'
                    ? 'scenario2-mode-btn active'
                    : 'scenario2-mode-btn'
                }
                onClick={() => onScenario2Update('mode', 'profit')}
              >
                {t('scenario2.profit')}
              </button>
              <button
                type="button"
                className={
                  scenario2Filters.mode === 'loss'
                    ? 'scenario2-mode-btn active'
                    : 'scenario2-mode-btn'
                }
                onClick={() => onScenario2Update('mode', 'loss')}
              >
                {t('scenario2.loss')}
              </button>
            </div>
          </label>

          <button
            type="button"
            className="filter-btn"
            onClick={handleScenario2Submit}
          >
            {t('filters.apply')}
          </button>
        </div>
      </div>
    </form>
  );
};

export default FilterForm;
