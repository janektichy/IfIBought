import React from 'react';

const Toolbar = () => {
  return (
    <div className="toolbar">
      <div className="toolbar-inner">
        <h1 className="app-title">If I Bought</h1>
        <div className="toolbar-actions">
          <button className="toolbar-btn">⚙️</button>
          <button className="toolbar-btn">🌓</button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
