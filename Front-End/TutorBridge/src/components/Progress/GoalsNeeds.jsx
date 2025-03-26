import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const GoalsNeeds = ({ 
  studentData, 
  selectedGoals, 
  setSelectedGoals, 
  selectedNeeds, 
  setSelectedNeeds,
  showTemporaryMessage,
  needsChartLabels,
  needsChartData,
  setNeedsChartLabels,
  setNeedsChartData,
  setStudentData,
  selectedStudent,
  userRole,
  setTutorNotification,
  setShowTutorNotification,
  selectedModules = [] // Prop for selected modules
}) => {
  // State for custom comments
  const [customComments, setCustomComments] = useState("");
  
  // State to track module-specific goals and needs
  const [moduleGoalsOptions, setModuleGoalsOptions] = useState([]);
  const [moduleNeedsOptions, setModuleNeedsOptions] = useState([]);
  
  // State for API data
  const [modulesData, setModulesData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch module data when selected modules change
  useEffect(() => {
    const fetchModuleData = async () => {
      if (!selectedModules || selectedModules.length === 0) {
        setModuleGoalsOptions([]);
        setModuleNeedsOptions([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const newModulesData = { ...modulesData };
        
        for (const moduleName of selectedModules) {
          // Skip if we already have this module's data
          if (newModulesData[moduleName]) {
            continue;
          }
          
          // First, get the module ID by name
          const moduleResponse = await fetch(`http://localhost:8080/api/modules?name=${encodeURIComponent(moduleName)}`);
          
          if (!moduleResponse.ok) {
            throw new Error(`Failed to fetch module data for ${moduleName}`);
          }
          
          const moduleInfo = await moduleResponse.json();
          
          if (moduleInfo && moduleInfo.length > 0) {
            const moduleId = moduleInfo[0].id;
            
            try {
              // Then get the goals and needs for this module
              const goalsNeedsResponse = await fetch(`http://localhost:8080/api/module-goals-needs/${moduleId}`);
              
              if (!goalsNeedsResponse.ok) {
                throw new Error(`Failed to fetch goals and needs for module ${moduleName}`);
              }
              
              const goalsNeedsData = await goalsNeedsResponse.json();
              
              // Extract goals and needs
              const goals = [];
              const needs = [];
              
              if (Array.isArray(goalsNeedsData)) {
                goalsNeedsData.forEach(item => {
                  if (item && item.type && item.description) {
                    if (item.type.toLowerCase() === 'goal') {
                      goals.push(item.description);
                    } else if (item.type.toLowerCase() === 'need') {
                      needs.push(item.description);
                    }
                  }
                });
              }
              
              // Store the data
              newModulesData[moduleName] = { goals, needs };
            } catch (err) {
              console.error(`Error fetching goals/needs for module ${moduleName}:`, err);
              newModulesData[moduleName] = { goals: [], needs: [] };
            }
          } else {
            // Module not found
            newModulesData[moduleName] = { goals: [], needs: [] };
          }
        }
        
        setModulesData(newModulesData);
      } catch (err) {
        console.error("Error fetching module data:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchModuleData();
  }, [selectedModules]);
  
  // Update goals and needs options when module data changes
  useEffect(() => {
    const newGoalsOptions = [];
    const newNeedsOptions = [];
    
    if (selectedModules && selectedModules.length > 0) {
      selectedModules.forEach(moduleName => {
        if (modulesData[moduleName]) {
          if (modulesData[moduleName].goals && modulesData[moduleName].goals.length > 0) {
            newGoalsOptions.push({
              module: moduleName,
              goals: modulesData[moduleName].goals
            });
          }
          
          if (modulesData[moduleName].needs && modulesData[moduleName].needs.length > 0) {
            newNeedsOptions.push({
              module: moduleName,
              needs: modulesData[moduleName].needs
            });
          }
        }
      });
    }
    
    setModuleGoalsOptions(newGoalsOptions);
    setModuleNeedsOptions(newNeedsOptions);
  }, [modulesData, selectedModules]);
  
  // Goals selection handler
  const handleGoalSelection = (event) => {
    const selectedGoal = event.target.value;
    if (selectedGoal === "") return;
    
    if (selectedGoals.includes(selectedGoal)) {
      // Remove if already selected
      setSelectedGoals(prev => prev.filter(goal => goal !== selectedGoal));
    } else if (selectedGoals.length < 2) {
      // Add if less than 2 are selected
      setSelectedGoals(prev => [...prev, selectedGoal]);
    } else {
      // Show error message if already 2 selected
      showTemporaryMessage("You can only select up to 2 goals.");
    }
  };
  
  // Needs selection handler
  const handleNeedSelection = (event) => {
    const selectedNeed = event.target.value;
    if (selectedNeed === "") return;
    
    if (selectedNeeds.includes(selectedNeed)) {
      // Remove if already selected
      setSelectedNeeds(prev => prev.filter(need => need !== selectedNeed));
    } else if (selectedNeeds.length < 2) {
      // Add if less than 2 are selected
      setSelectedNeeds(prev => [...prev, selectedNeed]);
    } else {
      // Show error message if already 2 selected
      showTemporaryMessage("You can only select up to 2 needs.");
    }
  };
  
  // Submit goals and needs
  const handleSubmitGoalsNeeds = async () => {
    // Map student names to IDs in the database
    const studentIdMap = {
      "Alice": 1,
      "Bob": 2,
      "Charlie": 3
    };
    const studentId = studentIdMap[selectedStudent];
    
    if (!studentId) {
      console.error('Student ID not found for:', selectedStudent);
      showTemporaryMessage("Error: Student ID not found.");
      return;
    }
    
    try {
      // First, clear existing goals/needs for this student
      await fetch(`http://localhost:8080/api/students/${studentId}/goals-needs`, {
        method: 'DELETE',
      });
      
      // Get goal and need IDs from the same endpoint that gives us the descriptions
      const savedGoalsPromises = [];
      const savedNeedsPromises = [];
      
      // First, we'll fetch the data to get the IDs for goals
      if (selectedGoals.length > 0) {
        for (const moduleName of selectedModules) {
          // First, get the module ID by name
          const moduleResponse = await fetch(`http://localhost:8080/api/modules?name=${encodeURIComponent(moduleName)}`);
          
          if (moduleResponse.ok) {
            const moduleInfo = await moduleResponse.json();
            
            if (moduleInfo && moduleInfo.length > 0) {
              const moduleId = moduleInfo[0].id;
              
              // Then get goal IDs from this module
              const goalsNeedsResponse = await fetch(`http://localhost:8080/api/module-goals-needs/${moduleId}`);
              
              if (goalsNeedsResponse.ok) {
                const goalsNeedsData = await goalsNeedsResponse.json();
                
                // Find matching goals and save them
                if (Array.isArray(goalsNeedsData)) {
                  for (const item of goalsNeedsData) {
                    if (item && item.type && item.type.toLowerCase() === 'goal' && 
                        selectedGoals.includes(item.description)) {
                      
                      // Save this goal for the student
                      const goalData = {
                        goalNeedId: item.id,
                        customComment: customComments
                      };
                      
                      const savePromise = fetch(`http://localhost:8080/api/students/${studentId}/goals-needs`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(goalData),
                      });
                      
                      savedGoalsPromises.push(savePromise);
                    }
                  }
                }
              }
            }
          }
        }
      }
      
      // Now do the same for needs
      if (selectedNeeds.length > 0) {
        for (const moduleName of selectedModules) {
          // First, get the module ID by name
          const moduleResponse = await fetch(`http://localhost:8080/api/modules?name=${encodeURIComponent(moduleName)}`);
          
          if (moduleResponse.ok) {
            const moduleInfo = await moduleResponse.json();
            
            if (moduleInfo && moduleInfo.length > 0) {
              const moduleId = moduleInfo[0].id;
              
              // Then get need IDs from this module
              const goalsNeedsResponse = await fetch(`http://localhost:8080/api/module-goals-needs/${moduleId}`);
              
              if (goalsNeedsResponse.ok) {
                const goalsNeedsData = await goalsNeedsResponse.json();
                
                // Find matching needs and save them
                if (Array.isArray(goalsNeedsData)) {
                  for (const item of goalsNeedsData) {
                    if (item && item.type && item.type.toLowerCase() === 'need' && 
                        selectedNeeds.includes(item.description)) {
                      
                      // Save this need for the student
                      const needData = {
                        goalNeedId: item.id,
                        customComment: customComments
                      };
                      
                      const savePromise = fetch(`http://localhost:8080/api/students/${studentId}/goals-needs`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(needData),
                      });
                      
                      savedNeedsPromises.push(savePromise);
                    }
                  }
                }
              }
            }
          }
        }
      }
      
      // Wait for all goals and needs to be saved
      const allPromises = [...savedGoalsPromises, ...savedNeedsPromises];
      await Promise.all(allPromises);
      
      // Update chart data - include all selections from dropdowns
      const newNeedsLabels = [...selectedGoals, ...selectedNeeds];
      const newNeedsData = newNeedsLabels.length === 0 ? [] : 
                          Array(newNeedsLabels.length).fill(100 / newNeedsLabels.length);
      
      setNeedsChartLabels(newNeedsLabels);
      setNeedsChartData(newNeedsData);
      
      // Update student data state
      setStudentData({
        ...studentData,
        goalSelections: [...selectedGoals],
        needSelections: [...selectedNeeds],
        customComments: customComments,
        selectionSubmitted: true,
        needs: newNeedsData
      });
      
      // Show confirmation message
      showTemporaryMessage("Thank you! Your selections have been saved to the database.");
      
      // Show notification on tutor dashboard if in tutor mode
      if (userRole === "tutor") {
        setTutorNotification(`${selectedStudent} has updated their goals and needs.`);
        setShowTutorNotification(true);
        
        // Hide notification after 5 seconds
        setTimeout(() => {
          setShowTutorNotification(false);
        }, 5000);
      }
    } catch (error) {
      console.error('Error saving goals and needs:', error);
      showTemporaryMessage("Error saving your selections. Please try again.");
    }
  };

  // Use different colors based on the chart data
  const colorPalette = ['#3498db', '#2ecc71', '#9b59b6', '#e74c3c', '#f39c12', '#1abc9c', '#e67e22', '#34495e'];
  const backgroundColors = needsChartLabels.map((_, index) => colorPalette[index % colorPalette.length]);
  
  // Updated chart data config to use user selections directly
  const needsChartDataConfig = {
    labels: needsChartLabels,
    datasets: [{ 
      data: needsChartData, 
      backgroundColor: backgroundColors
    }]
  };

  // Check if modules are selected to enable/disable goals and needs selection
  const areModulesSelected = selectedModules && selectedModules.length > 0;

  return (
    <div className="card">
      <h3>Goals and Needs</h3>
      
      {!areModulesSelected ? (
        // Show message when no modules are selected
        <PlaceholderMessage
          icon="📚"
          title="Please select your modules first"
          messages={[
            "You need to select at least one module before you can choose goals and needs.",
            "Please go to the Module Selection section to choose your modules."
          ]}
          className="needs-placeholder"
        />
      ) : isLoading ? (
        // Show loading state
        <div className="loading-message">Loading goals and needs for your selected modules...</div>
      ) : error ? (
        // Show error state
        <div className="error-message">Error loading data: {error}</div>
      ) : (
        <div className="goals-needs-controls">
          {/* Goals dropdown - grouped by module */}
          <div className="dropdown-container">
            <select 
              className="goals-dropdown" 
              value="" 
              onChange={handleGoalSelection}
              disabled={!areModulesSelected}
            >
              <option value="" disabled>Select Goal (0-2)</option>
              {moduleGoalsOptions.map((moduleGoals, moduleIndex) => (
                <optgroup key={moduleIndex} label={`Goals for ${moduleGoals.module}`}>
                  {moduleGoals.goals.map((goal, goalIndex) => (
                    <option 
                      key={`${moduleIndex}-${goalIndex}`} 
                      value={goal}
                      disabled={selectedGoals.includes(goal)}
                    >
                      {goal} {selectedGoals.includes(goal) ? '(Selected)' : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <div className="selected-items">
              {selectedGoals.map((goal, index) => (
                <span key={index} className="selected-item">
                  {goal}
                  <button onClick={() => setSelectedGoals(prev => prev.filter(g => g !== goal))}>×</button>
                </span>
              ))}
            </div>
          </div>
          
          {/* Needs dropdown - grouped by module */}
          <div className="dropdown-container">
            <select 
              className="needs-dropdown" 
              value="" 
              onChange={handleNeedSelection}
              disabled={!areModulesSelected}
            >
              <option value="" disabled>Select Need (0-2)</option>
              {moduleNeedsOptions.map((moduleNeeds, moduleIndex) => (
                <optgroup key={moduleIndex} label={`Needs for ${moduleNeeds.module}`}>
                  {moduleNeeds.needs.map((need, needIndex) => (
                    <option 
                      key={`${moduleIndex}-${needIndex}`} 
                      value={need}
                      disabled={selectedNeeds.includes(need)}
                    >
                      {need} {selectedNeeds.includes(need) ? '(Selected)' : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <div className="selected-items">
              {selectedNeeds.map((need, index) => (
                <span key={index} className="selected-item">
                  {need}
                  <button onClick={() => setSelectedNeeds(prev => prev.filter(n => n !== need))}>×</button>
                </span>
              ))}
            </div>
          </div>
          
          {/* Single Comment Box for Additional Goals and Needs */}
          <div className="comment-container">
            <label htmlFor="custom-comments">Additional Goals and Needs:</label>
            <textarea
              id="custom-comments"
              className="comment-input"
              value={customComments}
              onChange={(e) => setCustomComments(e.target.value)}
              placeholder="Enter any additional goals or needs not listed above..."
              rows="4"
              disabled={!areModulesSelected}
            ></textarea>
          </div>
          
          <button 
            className="submit-goals-needs" 
            onClick={handleSubmitGoalsNeeds}
            disabled={!areModulesSelected}
          >
            Submit
          </button>
        </div>
      )}
      
      {areModulesSelected && selectedGoals.length === 0 && selectedNeeds.length === 0 && !studentData.selectionSubmitted ? (
        <PlaceholderMessage
          icon="🎯"
          title="Please Select your goals and needs"
          messages={[
            "Use the dropdown menus above to select up to 2 goals and 2 needs.",
            "Or enter your custom goals and needs in the comment box below."
          ]}
          className="needs-placeholder"
        />
      ) : areModulesSelected && !isLoading && !error ? (
        <ChartWrapper 
          chartId="needsChart" 
          chartType="pie"
          data={needsChartDataConfig}
          ariaLabel="Student goals and needs chart"
        />
      ) : null}

      <style jsx>{`
        .loading-message,
        .error-message {
          text-align: center;
          padding: 20px;
          background-color: #f9f9f9;
          border-radius: 5px;
          margin: 20px 0;
        }
        
        .error-message {
          color: #e74c3c;
          border: 1px solid #e74c3c;
        }
        
        .comment-input {
          width: 100%;
          padding: 12px;
          border: 1px solid #e0e0e0;
          border-radius: 4px;
          background-color: white;
          color: #333;
          font-size: 14px;
          resize: vertical;
        }

        .comment-input::placeholder {
          color: #aaa;
        }

        .comment-input:focus {
          outline: none;
          border-color: #3498db;
          box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
        }
      `}</style>
    </div>
  );
};

export default GoalsNeeds;