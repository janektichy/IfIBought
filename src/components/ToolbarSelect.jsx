import React, { useState, useRef, useEffect } from 'react';

const ToolbarSelect = ({ value, options, onChange, renderButton, renderOption }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="toolbar-select" ref={ref}>
      <button
        type="button"
        className="toolbar-select-btn"
        onClick={() => setOpen(!open)}
      >
        {renderButton(value)}
      </button>
      {open && (
        <div className="toolbar-select-options">
          {options.map((option) => (
            <div
              key={option.value}
              className={
                option.value === value
                  ? 'toolbar-select-option selected'
                  : 'toolbar-select-option'
              }
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {renderOption(option)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ToolbarSelect;
