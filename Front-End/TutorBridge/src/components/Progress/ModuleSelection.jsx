import React from 'react';
import ChartWrapper from "./ChartWrapper";

const ModuleSelection = ({
  selectedModules,
  setSelectedModules,
  showTemporaryMessage,
  availableModules = [],
  modulesWithIds = [],
  savedModules = [],
  onDeleteModule
}) => {
  const handleModuleSelection = (event) => {
    const selectedModule = event.target.value;
    if (selectedModule === "") return;
    
    if (selectedModules.includes(selectedModule)) {
      setSelectedModules((prevModules) =>
        prevModules.filter((module) => module !== selectedModule)
      );
    } else if (selectedModules.length < 3) {
      setSelectedModules((prevModules) => [...prevModules, selectedModule]);
    } else {
      showTemporaryMessage("You can only select up to 3 modules.");
    }
  };
  
  const moduleChartData = {
    labels: selectedModules,
    datasets: [{
      data: selectedModules.map(() => Math.floor(Math.random() * 100)),
      backgroundColor: ['#ff6384', '#36a2eb', '#cc65fe']
    }]
  };
  
  // Find the saved module ID for a given module name
  const findSavedModuleId = (moduleName) => {
    const moduleObj = modulesWithIds.find(m => m.name === moduleName);
    if (!moduleObj) return null;
    const savedModule = savedModules.find(sm => sm.module.id === moduleObj.id);
    return savedModule ? savedModule.id : null;
  };
  
  return (
    <>
      <div className="module-selection-controls">
        <select
          className="module-dropdown"
          onChange={handleModuleSelection}
          value=""
          aria-label="Select a module"
        >
          <option value="" disabled>📚 Select Module</option>
          {availableModules.map((module, index) => (
            <option key={index} value={module}>{module}</option>
          ))}
        </select>
        <div className="modules-counter">
          {selectedModules.length} of 3 selected
        </div>
      </div>
      
      {selectedModules.length > 0 ? (
        <div className="module-selection-content">
          <div className="selected-items">
            {selectedModules.map((module, index) => {
              // Find the saved module ID for deletion
              const savedModuleId = findSavedModuleId(module);
              return (
                <span key={index} className="selected-item">
                  {module}
                  <div className="module-actions">
                    <button
                      onClick={() => setSelectedModules(prev => prev.filter(m => m !== module))}
                      className="remove-item-btn"
                      aria-label={`Remove ${module} from selection`}
                      title="Remove from selection"
                    >×</button>
                    {savedModuleId && onDeleteModule && (
                      <button
                        onClick={() => onDeleteModule(savedModuleId)}
                        className="delete-module-btn"
                        aria-label={`Delete ${module} from database`}
                        title="Delete from database"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </span>
              );
            })}
          </div>
          <div className="module-chart-container">
            <ChartWrapper
              chartId="moduleSelectionChart"
              chartType="polarArea"
              data={moduleChartData}
              ariaLabel="Module selection chart"
            />
          </div>
        </div>
      ) : (
        <div className="placeholder-message">
          <div className="placeholder-icon">📚</div>
          <h2 className="placeholder-title">Please Select Your Modules</h2>
          <p className="placeholder-description">
            Use the dropdown menu above to select between 1 and 3 modules.
          </p>
          <p className="placeholder-description">
            Your module selections will appear here.
          </p>
        </div>
      )}
      
      <style jsx>{`
        .module-selection-controls {
          margin-bottom: 20px;
        }
        
        .module-dropdown {
          width: 100%;
          padding: 12px 16px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          font-size: 16px;
          margin-bottom: 10px;
          background-color: #fff;
        }
        
        .modules-counter {
          text-align: center;
          font-size: 14px;
          color: #6c757d;
          padding: 8px;
        }
        
        .selected-items {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 20px;
        }
        
        .selected-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 16px;
          background-color: #f0f7ff;
          border-radius: 4px;
          border: 1px solid #d1e3fa;
        }
        
        .module-actions {
          display: flex;
          gap: 8px;
        }
        
        .remove-item-btn, .delete-module-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .module-chart-container {
          height: 300px;
          width: 100%;
          position: relative;
        }
        
        .placeholder-message {
          background-color: #f5f7fa;
          padding: 60px 20px;
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          width: 100%;
          height: 100%;
          min-height: 400px;
        }
        
        .placeholder-icon {
          font-size: 40px;
          margin-bottom: 20px;
        }
        
        .placeholder-title {
          font-size: 24px;
          font-weight: 600;
          color: #333;
          margin-bottom: 20px;
        }
        
        .placeholder-description {
          font-size: 16px;
          color: #666;
          margin: 5px 0;
          line-height: 1.5;
          max-width: 80%;
        }
      `}</style>
    </>
  );
};

export default ModuleSelection;