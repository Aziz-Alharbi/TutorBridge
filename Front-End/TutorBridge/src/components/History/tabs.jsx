import React from 'react';

const Tabs = ({ children, value, onValueChange, className = '' }) => {
  return (
    <div className={`tabs-container ${className}`}>
      {children}
    </div>
  );
};

const TabsList = ({ children, className = '' }) => {
  return (
    <div className={`tabs-list ${className}`}>
      {children}
    </div>
  );
};

const TabsTrigger = ({ children, value, active, onClick, className = '' }) => {
  return (
    <button 
      className={`tabs-trigger ${active ? 'active' : ''} ${className}`} 
      onClick={() => onClick(value)}
    >
      {children}
    </button>
  );
};

export { Tabs, TabsList, TabsTrigger };