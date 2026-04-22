import React, { useState } from 'react';
import { FaCog } from 'react-icons/fa';
import { MdNightlight } from 'react-icons/md';
import ToolbarSelect from './ToolbarSelect';
import { useTranslation } from 'react-i18next';
import { UNIT_OPTIONS, LANGUAGE_OPTIONS } from '../config/toolbarConfig';

const Toolbar = ({ onUnitChange }) => {
  const { t, i18n } = useTranslation();

  const [unit, setUnit] = useState(sessionStorage.getItem('app-unit') || 'USD');
  const [language, setLanguage] = useState(i18n.language || 'en');

  const handleUnitChange = (newUnit) => {
    setUnit(newUnit);
    sessionStorage.setItem('app-unit', newUnit);
    onUnitChange?.();
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    sessionStorage.setItem('app-language', lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div className="toolbar">
      <div className="toolbar-inner">
        <div className="app-title">{t('appTitle')}</div>
        <div className="toolbar-actions">
          <ToolbarSelect
            value={unit}
            options={UNIT_OPTIONS}
            onChange={handleUnitChange}
            renderButton={(val) => <span>{val}</span>}
            renderOption={(opt) => <span>{opt.label}</span>}
          />
          <ToolbarSelect
            value={language}
            options={LANGUAGE_OPTIONS}
            onChange={handleLanguageChange}
            renderButton={(val) => {
              const selected = LANGUAGE_OPTIONS.find(opt => opt.value === val);
              return (
                <img
                  src={selected.icon}
                  alt={selected.label}
                  style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                />
              );
            }}
            renderOption={(opt) => (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <img
                  src={opt.icon}
                  alt={opt.label}
                  style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                />
                <span>{opt.label}</span>
              </span>
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
