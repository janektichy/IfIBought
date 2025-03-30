import React from 'react';

const FilterForm = ({ years, onFilterChange }) => {
  return (
    <form className="filter-form" onSubmit={onFilterChange}>
      <div className="filter-section">
        <h3 className="filter-title">Growth Between Years</h3>
        <div className="filter-row">
          <label>
            Start Year:
            <select name="startYear">
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>

          <label>
            End Year:
            <select name="endYear">
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>

          <label>
            Invested Amount:
            <input type="number" name="amount" min="0" placeholder="$" />
          </label>

          <button type="submit" className="filter-btn">Apply</button>
        </div>
      </div>

      <hr />

      {/* Keep second mock section unchanged */}
      <div className="filter-section">
        <h3 className="filter-title">Scenario 2</h3>
        <div className="filter-row">
          <label>Label A: <input type="text" /></label>
          <label>Label B: <input type="text" /></label>
          <label>Label C: <input type="text" /></label>
          <button className="filter-btn">Apply</button>
        </div>
      </div>
    </form>
  );
};

export default FilterForm;
