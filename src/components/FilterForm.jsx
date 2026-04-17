import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getUnit } from '../models/appConfigModel';

const FilterSectionCard = ({
  id,
  title,
  helpText,
  isHelpOpen,
  onToggleHelp,
  isCollapsed,
  onToggleCollapsed,
  rowClassName = '',
  onReset,
  onApply,
  applyButtonType = 'button',
  isApplying,
  applyLabel,
  applyingLabel,
  resetLabel,
  collapseLabel,
  expandLabel,
  children
}) => {
  const contentId = `${id}-content`;
  const rowClasses = rowClassName ? `filter-row ${rowClassName}` : 'filter-row';

  return (
    <section className="app-section collapsible-panel">
      <div className="panel-header">
        <div className="filter-title-group">
          <h3 className="filter-title">{title}</h3>
          <button
            type="button"
            className="filter-info-btn"
            onClick={onToggleHelp}
            title={helpText}
          >
            !
          </button>
          {isHelpOpen && (
            <div className="filter-info-popover">
              {helpText}
            </div>
          )}
        </div>

        <button
          type="button"
          className="filter-collapse-btn"
          onClick={onToggleCollapsed}
          aria-expanded={!isCollapsed}
          aria-controls={contentId}
        >
          {isCollapsed ? expandLabel : collapseLabel}
        </button>
      </div>

      {!isCollapsed && (
        <div id={contentId} className="panel-content">
          <div className={rowClasses}>
            {children}
          </div>

          <div className="filter-actions-row">
            <button
              type="button"
              className="reset-btn"
              onClick={onReset}
              title={resetLabel}
            >
              {resetLabel}
            </button>
            <button
              type={applyButtonType}
              className={isApplying ? 'filter-btn loading' : 'filter-btn'}
              onClick={applyButtonType === 'button' ? onApply : undefined}
              disabled={isApplying}
            >
              {isApplying ? applyingLabel : applyLabel}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

const FilterForm = ({
  years,
  onFilterChange,
  defaultFilters,
  onFilterUpdate,
  onResetFilters,
  isPrimaryApplying,
  scenario2Filters,
  onScenario2Update,
  onScenario2Submit,
  onScenario2Reset,
  isScenario2Applying
}) => {
  const { t } = useTranslation();
  const unit = getUnit();

  const [openHelp, setOpenHelp] = useState(null);
  const [collapsedSections, setCollapsedSections] = useState({
    primary: false,
    scenario2: false
  });
  const formRef = useRef(null);

  const handleScenario2Submit = (e) => {
    e.preventDefault();
    onScenario2Submit?.();
  };

  const toggleHelp = (id) => {
    setOpenHelp((prev) => (prev === id ? null : id));
  };

  const toggleSectionCollapsed = (id) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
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

  return (
    <form ref={formRef} className="filter-form" onSubmit={onFilterChange}>
      <FilterSectionCard
        id="primary"
        title={t('filters.section1')}
        helpText={t('filters.section1Help')}
        isHelpOpen={openHelp === 'primary'}
        onToggleHelp={() => toggleHelp('primary')}
        isCollapsed={collapsedSections.primary}
        onToggleCollapsed={() => toggleSectionCollapsed('primary')}
        onReset={onResetFilters}
        applyButtonType="submit"
        isApplying={isPrimaryApplying}
        applyLabel={t('filters.apply')}
        applyingLabel={t('filters.applying')}
        resetLabel={t('filters.reset')}
        collapseLabel={t('filters.collapseSection')}
        expandLabel={t('filters.expandSection')}
      >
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
      </FilterSectionCard>

      <FilterSectionCard
        id="scenario2"
        title={t('scenario2.title')}
        helpText={t('filters.section2Help')}
        isHelpOpen={openHelp === 'scenario2'}
        onToggleHelp={() => toggleHelp('scenario2')}
        isCollapsed={collapsedSections.scenario2}
        onToggleCollapsed={() => toggleSectionCollapsed('scenario2')}
        rowClassName="scenario2-row"
        onReset={onScenario2Reset}
        onApply={handleScenario2Submit}
        applyButtonType="button"
        isApplying={isScenario2Applying}
        applyLabel={t('filters.apply')}
        applyingLabel={t('filters.applying')}
        resetLabel={t('filters.reset')}
        collapseLabel={t('filters.collapseSection')}
        expandLabel={t('filters.expandSection')}
      >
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
      </FilterSectionCard>
    </form>
  );
};

export default FilterForm;
