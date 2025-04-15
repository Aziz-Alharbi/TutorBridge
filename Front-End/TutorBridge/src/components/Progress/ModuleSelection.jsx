import React, { useMemo, useCallback, useRef, useEffect } from "react";
import ChartWrapper from "./ChartWrapper";

const ModuleSelection = ({
  selectedModules,
  setSelectedModules,
  showTemporaryMessage,
  availableModules = [],
  modulesWithIds = [],
  savedModules = [],
  onDeleteModule,
  isLoading,
  chartKey, // Stable chart key from parent
}) => {
  // Track previous module selection for optimization
  const prevSelectedModulesRef = useRef([]);

  // Updated to properly handle module selection and pass it to parent
  const handleModuleSelection = useCallback(
    (event) => {
      const selectedModule = event.target.value;
      if (selectedModule === "") return;

      // Log the selection for debugging
      console.log("ModuleSelection: Module selected:", selectedModule);
      console.log("ModuleSelection: Current modules:", selectedModules);

      // Create safe copy of current selection
      const currentSelection = Array.isArray(selectedModules)
        ? [...selectedModules]
        : [];

      // Check if module is already selected
      if (currentSelection.includes(selectedModule)) {
        console.log("ModuleSelection: Removing module");
        // If already selected, remove it
        const updatedModules = currentSelection.filter(
          (module) => module !== selectedModule
        );
        setSelectedModules(updatedModules); // Pass to parent handler
      } else if (currentSelection.length < 3) {
        console.log("ModuleSelection: Adding module");
        // If not selected and we have room, add it
        const updatedModules = [...currentSelection, selectedModule];
        setSelectedModules(updatedModules); // Pass to parent handler
      } else {
        console.log("ModuleSelection: Limit reached");
        showTemporaryMessage("You can only select up to 3 modules.");
      }
    },
    [selectedModules, setSelectedModules, showTemporaryMessage]
  );

  // Create a unique chart ID based on the provided key - stable across renders
  const uniqueChartId = useMemo(
    () => `moduleSelectionChart-${chartKey || "default"}`,
    [chartKey]
  );

  // Reference to store chart instance
  const chartInstanceRef = useRef(null);

  // Cleanup chart on unmount or when chartKey changes
  useEffect(() => {
    return () => {
      if (chartInstanceRef.current) {
        try {
          chartInstanceRef.current.destroy();
          chartInstanceRef.current = null;
        } catch (err) {
          console.error("Error destroying chart:", err);
        }
      }
    };
  }, [chartKey]);

  // Stabilize chart updates - compare with previous data before updating
  // useEffect(() => {
  //   prevSelectedModulesRef.current = [...selectedModules];
  // }, [selectedModules]);

  // Memoize chart data to prevent unnecessary re-renders
  const moduleChartData = useMemo(() => {
    // Check if selection hasn't changed to prevent unnecessary updates
    if (
      JSON.stringify(selectedModules) ===
        JSON.stringify(prevSelectedModulesRef.current) &&
      chartInstanceRef.current
    ) {
      // Return null to skip update when data hasn't changed
      return null;
    }

    // Generate new chart data when selection changes
    return {
      labels: selectedModules,
      datasets: [
        {
          data: selectedModules.map(() => Math.floor(Math.random() * 100)),
          backgroundColor: ["#ff6384", "#36a2eb", "#cc65fe"].slice(
            0,
            selectedModules.length
          ),
        },
      ],
    };
  }, [selectedModules]);

  // Chart options - memoized to prevent recreation on render
  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: "bottom",
        },
      },
      animation: false, // Disable animation initially
    }),
    []
  );

  // Find the saved module ID for a given module name
  const findSavedModuleId = useCallback(
    (moduleName) => {
      const moduleObj = modulesWithIds.find((m) => m.name === moduleName);
      if (!moduleObj) return null;
      const savedModule = savedModules.find(
        (sm) => sm.module && sm.module.id === moduleObj.id
      );
      return savedModule ? savedModule.id : null;
    },
    [modulesWithIds, savedModules]
  );

  // Handle direct removal of a module - with safety check
  const handleRemoveModule = useCallback(
    (moduleToRemove) => {
      if (!moduleToRemove) return;

      console.log("ModuleSelection: Removing module directly:", moduleToRemove);
      const updatedModules = selectedModules.filter(
        (module) => module !== moduleToRemove
      );
      setSelectedModules(updatedModules);
    },
    [selectedModules, setSelectedModules]
  );

  // Handle chart creation and store reference
  const handleChartCreated = useCallback(
    (chart) => {
      chartInstanceRef.current = chart;
      console.log("Module selection chart created with ID:", uniqueChartId);
    },
    [uniqueChartId]
  );

  return (
    <>
      <div className="module-selection-controls">
        <select
          className="module-dropdown"
          onChange={handleModuleSelection}
          value=""
          aria-label="Select a module"
          disabled={isLoading}
        >
          <option value="" disabled>
            📚 Select Module
          </option>
          {availableModules.map((module, index) => (
            <option key={index} value={module}>
              {module}
            </option>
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
                      onClick={() => handleRemoveModule(module)}
                      className="remove-item-btn"
                      aria-label={`Remove ${module} from selection`}
                      title="Remove from selection"
                      disabled={isLoading}
                    >
                      ×
                    </button>
                    {savedModuleId && onDeleteModule && (
                      <button
                        onClick={() => onDeleteModule(savedModuleId)}
                        className="delete-module-btn"
                        aria-label={`Delete ${module} from database`}
                        title="Delete from database"
                        disabled={isLoading}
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
            {moduleChartData && (
              <ChartWrapper
                chartId={uniqueChartId}
                chartType="polarArea"
                data={moduleChartData}
                options={chartOptions}
                ariaLabel="Module selection chart"
                onChartRef={handleChartCreated}
              />
            )}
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

        .remove-item-btn,
        .delete-module-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .remove-item-btn:disabled,
        .delete-module-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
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

export default React.memo(ModuleSelection);