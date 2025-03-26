import React from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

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
        <PlaceholderMessage
          icon="📚"
          title="Please Select Your Modules"
          messages={[
            "Use the dropdown menu above to select between 1 and 3 modules.",
            "Your module selections will appear here."
          ]}
          className="module-placeholder"
        />
      )}
    </>
  );
};

export default ModuleSelection;