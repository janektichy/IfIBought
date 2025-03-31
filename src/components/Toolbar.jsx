import React, { useState } from 'react';
import { FaCog } from 'react-icons/fa';
import { MdNightlight } from 'react-icons/md';
import ToolbarSelect from './ToolbarSelect';
import { useTranslation } from 'react-i18next';

const unitOptions = [
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'CZK', label: 'CZK' },
];

const languageOptions = [
  {
    value: 'en',
    label: 'angličtina',
    icon: 'https://hatscripts.github.io/circle-flags/flags/uk.svg'
  },
  {
    value: 'cz',
    label: 'čeština',
    icon: 'https://hatscripts.github.io/circle-flags/flags/cz.svg'
  }
];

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
            options={unitOptions}
            onChange={handleUnitChange}
            renderButton={(val) => <span>{val}</span>}
            renderOption={(opt) => <span>{opt.label}</span>}
          />
          <ToolbarSelect
            value={language}
            options={languageOptions}
            onChange={handleLanguageChange}
            renderButton={(val) => {
              const selected = languageOptions.find(opt => opt.value === val);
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
          <button className="toolbar-btn"><FaCog /></button>
          <button className="toolbar-btn"><MdNightlight /></button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
