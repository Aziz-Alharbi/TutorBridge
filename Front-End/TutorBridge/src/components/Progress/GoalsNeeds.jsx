import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const GoalsNeeds = ({ selectedModules, studentData, onGoalsNeedsChange }) => {
    const [modulesData, setModulesData] = useState({});
    const [selectedGoals, setSelectedGoals] = useState([]);
    const [selectedNeeds, setSelectedNeeds] = useState([]);
    const [customComments, setCustomComments] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    // Constants
    const API_BASE_URL = 'http://localhost:8080';
    // Use a default student ID if one isn't provided
    const studentId = studentData?.id || 1;

    // Debug log to check studentData
    useEffect(() => {
        console.log("Student data received:", studentData);
    }, [studentData]);

    // Notify parent component of changes in goals and needs
    useEffect(() => {
        if (onGoalsNeedsChange && typeof onGoalsNeedsChange === 'function') {
            onGoalsNeedsChange({
                goals: selectedGoals.map(goal => getDisplayText(goal)),
                needs: selectedNeeds.map(need => getDisplayText(need)),
                customComments,
                hasData: selectedGoals.length > 0 || selectedNeeds.length > 0 || customComments.trim() !== ''
            });
        }
    }, [selectedGoals, selectedNeeds, customComments, onGoalsNeedsChange]);

    // Fetch goals and needs for selected modules
    useEffect(() => {
        const fetchModulesGoalsNeeds = async () => {
            if (!selectedModules || selectedModules.length === 0) return;
            setIsLoading(true);
            setError(null);
            try {
                // Fetch goals and needs for each selected module
                const moduleDataPromises = selectedModules.map(async (module) => {
                    // Extract the module name
                    const moduleName = typeof module === 'object' ? module.name : module;
                    
                    try {
                        // Use the direct endpoint to fetch goals and needs by module name
                        const response = await fetch(`${API_BASE_URL}/api/module-goals-needs/by-module-name/${encodeURIComponent(moduleName)}`);
                        
                        if (!response.ok) {
                            const errorText = await response.text();
                            throw new Error(`Failed to fetch data for module: ${moduleName}. ${errorText}`);
                        }
                        
                        const data = await response.json();
                        
                        return {
                            moduleName,
                            goals: data.goals || [],
                            needs: data.needs || []
                        };
                    } catch (err) {
                        console.error(`Error for module ${moduleName}:`, err);
                        throw new Error(`Error loading goals and needs for ${moduleName}: ${err.message}`);
                    }
                });

                const moduleData = await Promise.all(moduleDataPromises);

                // Convert array to object for easy access
                const modulesDataObj = moduleData.reduce((acc, moduleInfo) => {
                    acc[moduleInfo.moduleName] = {
                        goals: moduleInfo.goals,
                        needs: moduleInfo.needs
                    };
                    return acc;
                }, {});

                setModulesData(modulesDataObj);
            } catch (err) {
                console.error('Error fetching module data:', err);
                setError(`Error loading goals and needs: ${err.message}`);
            } finally {
                setIsLoading(false);
            }
        };

        fetchModulesGoalsNeeds();
    }, [selectedModules]);

    // Helper function to count selected goals for a module
    const countGoalsForModule = (moduleName) => {
        return selectedGoals.filter(goal => goal.startsWith(`${moduleName}:`)).length;
    };

    // Helper function to count selected needs for a module
    const countNeedsForModule = (moduleName) => {
        return selectedNeeds.filter(need => need.startsWith(`${moduleName}:`)).length;
    };

    // Helper function to safely access description from goal/need objects
    const getDescription = (item) => {
        // Try different possible property names for description
        return item.description || item.name || item.content || item.text || item.value || 
               (typeof item === 'string' ? item : JSON.stringify(item));
    };

    // Handler for deleting a specific module's goals and needs
    const handleDeleteModuleGoalsNeeds = async (moduleName) => {
        if (window.confirm(`Are you sure you want to delete all goals and needs for ${moduleName}?`)) {
            try {
                setIsLoading(true);
                
                // First, get all selected goals and needs for this module
                const moduleGoals = selectedGoals.filter(g => g.startsWith(`${moduleName}:`));
                const moduleNeeds = selectedNeeds.filter(n => n.startsWith(`${moduleName}:`));
                
                // Delete each goal and need from the backend
                for (const goalStr of moduleGoals) {
                    const [, goalId] = goalStr.split(':');
                    try {
                        // Find the student goal need ID associated with this goalNeedId
                        // This would require a new endpoint in your backend
                        // For now, we'll delete from local state only
                    } catch (err) {
                        console.error(`Error deleting goal ${goalId}:`, err);
                    }
                }
                
                for (const needStr of moduleNeeds) {
                    const [, needId] = needStr.split(':');
                    try {
                        // Find the student goal need ID associated with this goalNeedId
                        // This would require a new endpoint in your backend
                        // For now, we'll delete from local state only
                    } catch (err) {
                        console.error(`Error deleting need ${needId}:`, err);
                    }
                }
                
                // Update local state to remove this module's goals and needs
                setSelectedGoals(prev => prev.filter(g => !g.startsWith(`${moduleName}:`)));
                setSelectedNeeds(prev => prev.filter(n => !n.startsWith(`${moduleName}:`)));
                
                setSuccessMessage(`Goals and needs for ${moduleName} have been deleted.`);
                
                // Hide success message after 3 seconds
                setTimeout(() => {
                    setSuccessMessage(null);
                }, 3000);
                
            } catch (err) {
                console.error('Error deleting module goals and needs:', err);
                setError(`Error deleting goals and needs: ${err.message}`);
            } finally {
                setIsLoading(false);
            }
        }
    };

    // Handler for deleting all goals and needs
    const handleDeleteAllGoalsNeeds = async () => {
        if (window.confirm('Are you sure you want to delete all goals and needs?')) {
            try {
                setIsLoading(true);
                
                // Call the backend API to delete all goals and needs for this student
                const response = await fetch(`${API_BASE_URL}/api/students/${studentId}/goals-needs`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`Failed to delete goals and needs: ${errorText}`);
                }
                
                // Clear the local state
                setSelectedGoals([]);
                setSelectedNeeds([]);
                setCustomComments('');
                
                // Notify parent component that data has changed (for StudentNeeds component)
                if (onGoalsNeedsChange && typeof onGoalsNeedsChange === 'function') {
                    onGoalsNeedsChange({
                        goals: [],
                        needs: [],
                        customComments: '',
                        hasData: false,
                        deleted: true // Signal that this was a deletion operation
                    });
                }
                
                setSuccessMessage('All goals and needs have been deleted.');
                
                // Hide success message after 3 seconds
                setTimeout(() => {
                    setSuccessMessage(null);
                }, 3000);
                
            } catch (err) {
                console.error('Error deleting goals and needs:', err);
                setError(`Error deleting goals and needs: ${err.message}`);
            } finally {
                setIsLoading(false);
            }
        }
    };

    // Handler for goal dropdown selection
    const handleGoalDropdownChange = (e, moduleName, index) => {
        const goalId = e.target.value;
        
        if (!goalId) return; // If empty selection, do nothing
        
        // Find the goal object
        const goal = modulesData[moduleName]?.goals.find(g => g.id.toString() === goalId);
        if (!goal) return;
        
        const goalText = getDescription(goal);
        const fullGoalValue = `${moduleName}:${goalId}:${goalText}`;
        
        // Check if we already have 2 goals for this module
        const existingGoals = selectedGoals.filter(g => g.startsWith(`${moduleName}:`));
        if (existingGoals.length >= 2 && !existingGoals.some(g => g.split(':')[1] === goalId)) {
            // If we already have 2 goals and this is a new one, show an alert
            alert(`You can only select up to 2 goals for ${moduleName}`);
            return;
        }
        
        // If this goal is already selected, remove it
        if (selectedGoals.includes(fullGoalValue)) {
            setSelectedGoals(prev => prev.filter(g => g !== fullGoalValue));
            return;
        }
        
        // Add the new selection
        setSelectedGoals(prev => [...prev, fullGoalValue]);
    };

    // Handler for need dropdown selection
    const handleNeedDropdownChange = (e, moduleName, index) => {
        const needId = e.target.value;
        
        if (!needId) return; // If empty selection, do nothing
        
        // Find the need object
        const need = modulesData[moduleName]?.needs.find(n => n.id.toString() === needId);
        if (!need) return;
        
        const needText = getDescription(need);
        const fullNeedValue = `${moduleName}:${needId}:${needText}`;
        
        // Check if we already have 2 needs for this module
        const existingNeeds = selectedNeeds.filter(n => n.startsWith(`${moduleName}:`));
        if (existingNeeds.length >= 2 && !existingNeeds.some(n => n.split(':')[1] === needId)) {
            // If we already have 2 needs and this is a new one, show an alert
            alert(`You can only select up to 2 needs for ${moduleName}`);
            return;
        }
        
        // If this need is already selected, remove it
        if (selectedNeeds.includes(fullNeedValue)) {
            setSelectedNeeds(prev => prev.filter(n => n !== fullNeedValue));
            return;
        }
        
        // Add the new selection
        setSelectedNeeds(prev => [...prev, fullNeedValue]);
    };

    // Helper function to get display text (remove module prefix and ID)
    const getDisplayText = (value) => {
        const parts = value.split(':');
        return parts.length > 2 ? parts[2] : parts[1];
    };

    // Check if modules are selected
    const areModulesSelected = selectedModules && selectedModules.length > 0;

    // Prepare chart data for the pie chart
    const needsChartData = {
        labels: selectedGoals.map(getDisplayText).concat(selectedNeeds.map(getDisplayText)),
        datasets: [{
            data: Array(selectedGoals.length + selectedNeeds.length).fill(100 / (selectedGoals.length + selectedNeeds.length || 1)),
            backgroundColor: ['#ff6384', '#36a2eb', '#cc65fe', '#ffcd56', '#4bc0c0', '#9966ff']
        }]
    };

    // Modified Submit handler with better error handling
    const handleSubmitGoalsNeeds = async () => {
        try {
            setIsLoading(true);
            setError(null);
            setSuccessMessage(null);
            
            // Check if we have anything to submit
            if (selectedGoals.length === 0 && selectedNeeds.length === 0 && !customComments.trim()) {
                setError('Please select at least one goal or need, or add a custom comment.');
                setIsLoading(false);
                return;
            }
            
            // Build student goal need entries to submit to API
            const studentGoalNeeds = [];
            
            // Add goals
            for (const goalStr of selectedGoals) {
                const [moduleName, goalId] = goalStr.split(':');
                studentGoalNeeds.push({
                    goalNeedId: parseInt(goalId),
                    customComment: ''
                });
            }
            
            // Add needs
            for (const needStr of selectedNeeds) {
                const [moduleName, needId] = needStr.split(':');
                studentGoalNeeds.push({
                    goalNeedId: parseInt(needId),
                    customComment: ''
                });
            }
            
            // Add custom comment if provided
            if (customComments.trim()) {
                // Find an ID to attach the comment to, or use a default
                let goalNeedId = 0;
                
                if (selectedGoals.length > 0) {
                    const [, firstGoalId] = selectedGoals[0].split(':');
                    goalNeedId = parseInt(firstGoalId);
                } else if (selectedNeeds.length > 0) {
                    const [, firstNeedId] = selectedNeeds[0].split(':');
                    goalNeedId = parseInt(firstNeedId);
                } else {
                    // Try to find a goal/need from available modules
                    for (const moduleName of Object.keys(modulesData)) {
                        const moduleGoals = modulesData[moduleName]?.goals || [];
                        const moduleNeeds = modulesData[moduleName]?.needs || [];
                        
                        if (moduleGoals.length > 0) {
                            goalNeedId = moduleGoals[0].id;
                            break;
                        } else if (moduleNeeds.length > 0) {
                            goalNeedId = moduleNeeds[0].id;
                            break;
                        }
                    }
                    
                    // Fallback to ID 1 if nothing else is available
                    if (goalNeedId === 0) goalNeedId = 1;
                }
                
                studentGoalNeeds.push({
                    goalNeedId: goalNeedId,
                    customComment: customComments
                });
            }
            
            // Submit all goal/need selections in a single request instead of multiple
            // This is a new endpoint you'll need to create on the backend
            console.log("Submitting student goal needs:", studentGoalNeeds);
            
            // Try to use the batch endpoint first (create this on your backend)
            try {
                const batchResponse = await fetch(`${API_BASE_URL}/api/students/${studentId}/goals-needs/batch`, {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(studentGoalNeeds)
                });
                
                if (batchResponse.ok) {
                    setSuccessMessage('Your goals and needs have been saved successfully!');
                    
                    // Notify parent component about the changes
                    if (onGoalsNeedsChange && typeof onGoalsNeedsChange === 'function') {
                        // Transform goal and need objects to simple strings for the parent component
                        const transformedGoals = selectedGoals.map(getDisplayText);
                        const transformedNeeds = selectedNeeds.map(getDisplayText);
                        
                        onGoalsNeedsChange({
                            goals: transformedGoals,
                            needs: transformedNeeds,
                            customComments: customComments,
                            hasData: transformedGoals.length > 0 || transformedNeeds.length > 0 || customComments.trim() !== ''
                        });
                    }
                    
                    setTimeout(() => setSuccessMessage(null), 3000);
                    return;
                }
                
                // If batch endpoint fails or doesn't exist, fall back to individual requests
                console.log("Batch submission failed, falling back to individual requests");
            } catch (batchErr) {
                console.log("Batch endpoint not available, falling back to individual requests", batchErr);
            }
            
            // Fall back to individual requests (original approach)
            let successCount = 0;
            let failedItems = [];
            
            for (const item of studentGoalNeeds) {
                try {
                    // Make sure URLs are correctly formatted 
                    const url = `${API_BASE_URL}/api/students/${studentId}/goals-needs`;
                    console.log(`Submitting to: ${url}`, item);
                    
                    const response = await fetch(url, {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(item)
                    });
                    
                    if (response.ok) {
                        successCount++;
                    } else {
                        const status = response.status;
                        let errorMessage = `Status ${status}`;
                        
                        try {
                            const errorText = await response.text();
                            console.error(`API Error (${status}):`, errorText);
                            errorMessage = errorText || errorMessage;
                        } catch (textErr) {
                            console.error("Couldn't read error response", textErr);
                        }
                        
                        failedItems.push({
                            goalNeedId: item.goalNeedId,
                            error: errorMessage
                        });
                    }
                } catch (itemErr) {
                    console.error("Network error:", itemErr);
                    failedItems.push({
                        goalNeedId: item.goalNeedId,
                        error: itemErr.message || "Network error"
                    });
                }
            }
            
            // Report results
            if (successCount === studentGoalNeeds.length) {
                setSuccessMessage('Your goals and needs have been saved successfully!');
            } else if (successCount > 0) {
                setSuccessMessage(`Partially successful! ${successCount} of ${studentGoalNeeds.length} items saved.`);
            } else {
                const firstError = failedItems.length > 0 
                    ? failedItems[0].error 
                    : "Please try again.";
                
                setError(`Failed to save your selections. ${firstError}`);
            }
            
            // Notify parent component if any items were successfully submitted
            if (successCount > 0) {
                // Notify parent component about the changes
                if (onGoalsNeedsChange && typeof onGoalsNeedsChange === 'function') {
                    // Transform goal and need objects to simple strings for the parent component
                    const transformedGoals = selectedGoals.map(getDisplayText);
                    const transformedNeeds = selectedNeeds.map(getDisplayText);
                    
                    onGoalsNeedsChange({
                        goals: transformedGoals,
                        needs: transformedNeeds,
                        customComments: customComments,
                        hasData: transformedGoals.length > 0 || transformedNeeds.length > 0 || customComments.trim() !== ''
                    });
                }
                
                // Hide success message after 3 seconds
                setTimeout(() => {
                    setSuccessMessage(null);
                }, 3000);
            }
            
        } catch (err) {
            console.error('Error in submission process:', err);
            setError(`Failed to save your selections. Please try again.`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="goals-needs-container">
            <div className="goals-needs-header">
                <h3>Goals and Needs</h3>
                {selectedModules && selectedModules.length > 0 && (
                    <button 
                        onClick={handleDeleteAllGoalsNeeds}
                        className="delete-all-button"
                    >
                        Delete All
                    </button>
                )}
            </div>
            
            {isLoading ? (
                <div className="loading-message">Loading goals and needs for your selected modules...</div>
            ) : error ? (
                <div className="error-notification">{error}</div>
            ) : successMessage ? (
                <div className="success-notification">{successMessage}</div>
            ) : null}
            
            {!areModulesSelected ? (
                <div className="progress-placeholder">
                    <div className="placeholder-icon">📚</div>
                    <h2 className="placeholder-title">Please Select Your Modules</h2>
                    <p className="placeholder-text">
                        Goals and needs information will be displayed once you have selected your modules.
                    </p>
                    <p className="placeholder-text">
                        Use the Module Selection section to choose between 1 and 3 modules.
                    </p>
                </div>
            ) : (
                <div className="goals-needs-content">
                    {/* Goals Section */}
                    <div className="section-title">Select Goal (0-2 per module)</div>
                    
                    {selectedModules.map((module, moduleIndex) => {
                        const moduleName = typeof module === 'object' ? module.name : module;
                        return (
                            <div key={`module-goals-${moduleIndex}`} className="module-section">
                                <div className="module-header">
                                    <h4>{moduleName} Goals</h4>
                                    <div className="module-actions">
                                        <div className="selection-count">
                                            {countGoalsForModule(moduleName)}/2 selected
                                        </div>
                                        <button
                                            onClick={() => handleDeleteModuleGoalsNeeds(moduleName)}
                                            className="delete-module-button"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                                <div className="dropdown-container">
                                    <select
                                        className="dropdown-select"
                                        onChange={(e) => handleGoalDropdownChange(e, moduleName, 0)}
                                    >
                                        <option value="">Select Goal 1</option>
                                        {modulesData[moduleName]?.goals.map((goal, i) => (
                                            <option 
                                                key={`goal-option-1-${i}`} 
                                                value={goal.id}
                                            >
                                                {getDescription(goal)}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className="dropdown-select"
                                        onChange={(e) => handleGoalDropdownChange(e, moduleName, 1)}
                                    >
                                        <option value="">Select Goal 2</option>
                                        {modulesData[moduleName]?.goals.map((goal, i) => (
                                            <option 
                                                key={`goal-option-2-${i}`} 
                                                value={goal.id}
                                            >
                                                {getDescription(goal)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        );
                    })}

                    {/* Needs Section */}
                    <div className="section-title">Select Need (0-2 per module)</div>
                    
                    {selectedModules.map((module, moduleIndex) => {
                        const moduleName = typeof module === 'object' ? module.name : module;
                        return (
                            <div key={`module-needs-${moduleIndex}`} className="module-section">
                                <div className="module-header">
                                    <h4>{moduleName} Needs</h4>
                                    <div className="selection-count">
                                        {countNeedsForModule(moduleName)}/2 selected
                                    </div>
                                </div>
                                <div className="dropdown-container">
                                    <select
                                        className="dropdown-select"
                                        onChange={(e) => handleNeedDropdownChange(e, moduleName, 0)}
                                    >
                                        <option value="">Select Need 1</option>
                                        {modulesData[moduleName]?.needs.map((need, i) => (
                                            <option 
                                                key={`need-option-1-${i}`} 
                                                value={need.id}
                                            >
                                                {getDescription(need)}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className="dropdown-select"
                                        onChange={(e) => handleNeedDropdownChange(e, moduleName, 1)}
                                    >
                                        <option value="">Select Need 2</option>
                                        {modulesData[moduleName]?.needs.map((need, i) => (
                                            <option 
                                                key={`need-option-2-${i}`} 
                                                value={need.id}
                                            >
                                                {getDescription(need)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        );
                    })}

                    {/* Chart Display */}
                    {(selectedGoals.length > 0 || selectedNeeds.length > 0) && (
                        <div className="chart-container">
                            <ChartWrapper
                                chartId="goalsNeedsChart"
                                chartType="pie"
                                data={needsChartData}
                                ariaLabel="Goals and needs pie chart"
                            />
                        </div>
                    )}

                    {/* Your Selections */}
                    <div className="section-title">Your Selections</div>
                    
                    <div className="selected-items-container">
                        {selectedModules.map((module, moduleIndex) => {
                            const moduleName = typeof module === 'object' ? module.name : module;
                            const moduleGoals = selectedGoals.filter(g => g.startsWith(`${moduleName}:`));
                            const moduleNeeds = selectedNeeds.filter(n => n.startsWith(`${moduleName}:`));
                            
                            if (moduleGoals.length === 0 && moduleNeeds.length === 0) {
                                return null;
                            }
                            
                            return (
                                <div key={`summary-${moduleIndex}`} className="module-selections">
                                    {moduleGoals.map((goal, i) => (
                                        <div key={`goal-tag-${i}`} className="selected-tag">
                                            <span className="tag-text">{getDisplayText(goal)}</span>
                                            <button 
                                                onClick={() => setSelectedGoals(prev => prev.filter(g => g !== goal))}
                                                className="remove-tag-button"
                                                aria-label={`Remove ${getDisplayText(goal)}`}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                    
                                    {moduleNeeds.map((need, i) => (
                                        <div key={`need-tag-${i}`} className="selected-tag">
                                            <span className="tag-text">{getDisplayText(need)}</span>
                                            <button 
                                                onClick={() => setSelectedNeeds(prev => prev.filter(n => n !== need))}
                                                className="remove-tag-button"
                                                aria-label={`Remove ${getDisplayText(need)}`}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>

                    {/* Additional Goals and Needs */}
                    <div className="comments-section">
                        <label htmlFor="custom-comments">Additional Goals and Needs:</label>
                        <textarea
                            id="custom-comments"
                            className="comments-textarea"
                            value={customComments}
                            onChange={(e) => setCustomComments(e.target.value)}
                            placeholder="Enter any additional goals or needs not listed above..."
                            rows="4"
                        ></textarea>
                    </div>

                    <button
                        className="submit-button"
                        onClick={handleSubmitGoalsNeeds}
                        disabled={isLoading}
                    >
                        Submit
                    </button>
                </div>
            )}

            <style jsx>{`
                /* Main Container */
                .goals-needs-container {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    background-color: #f8f9fa;
                    border-radius: 8px;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
                    padding: 0;
                    margin-bottom: 20px;
                    overflow: hidden;
                }

                /* Header */
                .goals-needs-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px 20px;
                    border-bottom: 1px solid #e0e0e0;
                }

                .goals-needs-header h3 {
                    font-size: 24px;
                    font-weight: 600;
                    margin: 0;
                    color: #333;
                }

                /* Content Area */
                .goals-needs-content {
                    padding: 20px;
                }

                /* Progress Overview Style Placeholder */
                .progress-placeholder {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    background-color: #f5f7fa;
                    padding: 60px 20px;
                    min-height: 400px;
                }

                .placeholder-icon {
                    font-size: 48px;
                    margin-bottom: 30px;
                }

                .placeholder-title {
                    font-size: 28px;
                    font-weight: 600;
                    color: #333;
                    margin-bottom: 25px;
                }

                .placeholder-text {
                    font-size: 18px;
                    color: #666;
                    margin: 8px 0;
                    max-width: 600px;
                }

                /* Buttons */
                .delete-all-button {
                    background-color: #e74c3c;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    padding: 8px 16px;
                    font-size: 14px;
                    cursor: pointer;
                    font-weight: 500;
                    transition: background-color 0.2s;
                }

                .delete-all-button:hover {
                    background-color: #c0392b;
                }

                .delete-module-button {
                    background-color: #
                    background-color: #e74c3c;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    padding: 5px 10px;
                    font-size: 12px;
                    cursor: pointer;
                    transition: background-color 0.2s;
                }

                .delete-module-button:hover {
                    background-color: #c0392b;
                }

                /* Section Headers */
                .section-title {
                    font-size: 18px;
                    font-weight: 600;
                    color: #333;
                    margin: 20px 0 15px 0;
                    padding-bottom: 8px;
                    border-bottom: 1px solid #e0e0e0;
                }

                /* Module Sections */
                .module-section {
                    background-color: #fff;
                    border-radius: 8px;
                    padding: 15px;
                    margin-bottom: 15px;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
                }

                .module-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 12px;
                }

                .module-header h4 {
                    font-size: 16px;
                    font-weight: 600;
                    margin: 0;
                    color: #333;
                }

                .module-actions {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .selection-count {
                    font-size: 14px;
                    color: #666;
                }

                /* Dropdowns */
                .dropdown-container {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                .dropdown-select {
                    width: 100%;
                    padding: 10px 12px;
                    border: 1px solid #ccc;
                    border-radius: 4px;
                    font-size: 14px;
                    color: #333;
                    background-color: white;
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23333' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 10px center;
                    padding-right: 30px;
                }

                .dropdown-select:focus {
                    outline: none;
                    border-color: #3498db;
                    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
                }

                /* Chart Container */
                .chart-container {
                    height: 300px;
                    width: 100%;
                    margin: 20px 0;
                }

                /* Selected Items */
                .selected-items-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                    margin-bottom: 20px;
                }

                .module-selections {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    width: 100%;
                }

                .selected-tag {
                    display: flex;
                    align-items: center;
                    background-color: #edf7ff;
                    border: 1px solid #c5e0f5;
                    border-radius: 4px;
                    padding: 6px 10px;
                    font-size: 14px;
                }

                .tag-text {
                    margin-right: 8px;
                    color: #2c3e50;
                }

                .remove-tag-button {
                    background: none;
                    border: none;
                    color: #7f8c8d;
                    font-size: 16px;
                    line-height: 1;
                    cursor: pointer;
                    padding: 0;
                    margin-left: auto;
                }

                .remove-tag-button:hover {
                    color: #e74c3c;
                }

                /* Comments Section */
                .comments-section {
                    margin: 20px 0;
                }

                .comments-section label {
                    display: block;
                    font-size: 16px;
                    font-weight: 500;
                    margin-bottom: 10px;
                    color: #333;
                }

                .comments-textarea {
                    width: 100%;
                    padding: 12px;
                    border: 1px solid #ccc;
                    border-radius: 4px;
                    font-size: 14px;
                    line-height: 1.5;
                    resize: vertical;
                    background-color: white;
                    color: #333;
                }

                .comments-textarea:focus {
                    outline: none;
                    border-color: #3498db;
                    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
                }

                /* Submit Button */
                .submit-button {
                    background-color: #3498db;
                    color: white;
                    width: 100%;
                    padding: 12px;
                    border: none;
                    border-radius: 4px;
                    font-size: 16px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: background-color 0.2s;
                    margin-top: 20px;
                }

                .submit-button:hover {
                    background-color: #2980b9;
                }

                .submit-button:disabled {
                    background-color: #95a5a6;
                    cursor: not-allowed;
                }

                /* Notification Messages */
                .loading-message,
                .error-notification,
                .success-notification {
                    padding: 15px 20px;
                    margin: 10px 0;
                    border-radius: 4px;
                    font-size: 14px;
                    text-align: center;
                }

                .loading-message {
                    background-color: #f8f9fa;
                    color: #495057;
                    border: 1px solid #e9ecef;
                }

                .error-notification {
                    background-color: #f8d7da;
                    color: #721c24;
                    border: 1px solid #f5c6cb;
                }

                .success-notification {
                    background-color: #d4edda;
                    color: #155724;
                    border: 1px solid #c3e6cb;
                }

                /* Responsive Adjustments */
                @media (max-width: 768px) {
                    .module-header {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 8px;
                    }

                    .module-actions {
                        width: 100%;
                        justify-content: space-between;
                    }
                }
            `}</style>
        </div>
    );
};

export default GoalsNeeds;