import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const GoalsNeeds = ({ selectedModules, studentData }) => {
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
                    credentials: 'include',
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

    // Submit handler - now without page reload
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
            
            let successCount = 0;
            let hasErrors = false;
            
            // Submit goals
            for (const goalStr of selectedGoals) {
                const [moduleName, goalId] = goalStr.split(':');
                
                try {
                    console.log(`Submitting goal ID: ${goalId} for student: ${studentId}`);
                    const response = await fetch(`${API_BASE_URL}/api/students/${studentId}/goals-needs`, {
                        method: 'POST',
                        credentials: 'include',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            goalNeedId: parseInt(goalId),
                            customComment: ''
                        })
                    });
                    
                    if (response.ok) {
                        successCount++;
                    } else {
                        const errorText = await response.text();
                        console.error(`Failed to submit goal ${goalId}: ${errorText}`);
                        hasErrors = true;
                    }
                } catch (goalErr) {
                    console.error(`Error submitting goal ${goalId}:`, goalErr);
                    hasErrors = true;
                }
            }
            
            // Submit needs
            for (const needStr of selectedNeeds) {
                const [moduleName, needId] = needStr.split(':');
                
                try {
                    console.log(`Submitting need ID: ${needId} for student: ${studentId}`);
                    const response = await fetch(`${API_BASE_URL}/api/students/${studentId}/goals-needs`, {
                        method: 'POST',
                        credentials: 'include',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            goalNeedId: parseInt(needId),
                            customComment: ''
                        })
                    });
                    
                    if (response.ok) {
                        successCount++;
                    } else {
                        const errorText = await response.text();
                        console.error(`Failed to submit need ${needId}: ${errorText}`);
                        hasErrors = true;
                    }
                } catch (needErr) {
                    console.error(`Error submitting need ${needId}:`, needErr);
                    hasErrors = true;
                }
            }
            
            // Submit custom comment if provided
            if (customComments.trim()) {
                try {
                    // Find the first available goal or need to attach the comment to
                    let goalNeedId = 0;
                    
                    // Try to get the first goal/need ID from the selections
                    if (selectedGoals.length > 0) {
                        const [, firstGoalId] = selectedGoals[0].split(':');
                        goalNeedId = parseInt(firstGoalId);
                    } else if (selectedNeeds.length > 0) {
                        const [, firstNeedId] = selectedNeeds[0].split(':');
                        goalNeedId = parseInt(firstNeedId);
                    } else {
                        // If no selections, get the first goal/need from the first module
                        const firstModuleName = selectedModules[0]?.name || selectedModules[0];
                        const moduleGoals = modulesData[firstModuleName]?.goals || [];
                        const moduleNeeds = modulesData[firstModuleName]?.needs || [];
                        
                        if (moduleGoals.length > 0) {
                            goalNeedId = moduleGoals[0].id;
                        } else if (moduleNeeds.length > 0) {
                            goalNeedId = moduleNeeds[0].id;
                        } else {
                            // Fallback to ID 1 if nothing else is available
                            goalNeedId = 1;
                        }
                    }
                    
                    console.log(`Submitting custom comment with goal/need ID: ${goalNeedId} for student: ${studentId}`);
                    const response = await fetch(`${API_BASE_URL}/api/students/${studentId}/goals-needs`, {
                        method: 'POST',
                        credentials: 'include',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            goalNeedId: goalNeedId,
                            customComment: customComments
                        })
                    });
                    
                    if (response.ok) {
                        successCount++;
                    } else {
                        const errorText = await response.text();
                        console.error(`Failed to submit custom comment: ${errorText}`);
                        hasErrors = true;
                    }
                } catch (commentErr) {
                    console.error('Error submitting custom comment:', commentErr);
                    hasErrors = true;
                }
            }
            
            // Report results without reloading the page
            if (successCount > 0) {
                if (hasErrors) {
                    setSuccessMessage(`Partially successful! ${successCount} items saved, but some failed.`);
                } else {
                    setSuccessMessage('Your goals and needs have been saved successfully!');
                }
                
                // Hide success message after 3 seconds
                setTimeout(() => {
                    setSuccessMessage(null);
                }, 3000);
            } else {
                setError('Failed to save your selections. Please try again.');
            }
            
        } catch (err) {
            console.error('Error in submission process:', err);
            setError(`Error: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Goals and Needs</h3>
                {selectedModules && selectedModules.length > 0 && (
                    <button
                        onClick={handleDeleteAllGoalsNeeds}
                        style={{
                            backgroundColor: '#f44336',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '6px 12px',
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                        aria-label="Delete all goals and needs"
                    >
                        Delete All
                    </button>
                )}
            </div>
            
            {isLoading ? (
                <div className="loading-message">Loading goals and needs for your selected modules...</div>
            ) : error ? (
                <div className="error-notification" style={{ color: 'red', marginBottom: '10px' }}>{error}</div>
            ) : successMessage ? (
                <div className="success-notification" style={{ color: 'green', marginBottom: '10px' }}>{successMessage}</div>
            ) : null}
            
            {!areModulesSelected ? (
                <PlaceholderMessage
                    icon="📚"
                    title="Please Select Your Modules"
                    messages={[
                        "Use the dropdown menu above to select between 1 and 3 modules.",
                        "Your module selections will appear here."
                    ]}
                    className="module-placeholder"
                />
            ) : (
                <div className="goals-needs-controls">
                    {/* Goals Section */}
                    <div className="section-title">Select Goal (0-2 per module)</div>
                    
                    {selectedModules.map((module, moduleIndex) => {
                        const moduleName = typeof module === 'object' ? module.name : module;
                        return (
                            <div key={`module-goals-${moduleIndex}`} className="module-section">
                                <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h4>{moduleName} Goals</h4>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <div className="selection-count" style={{ marginRight: '10px' }}>
                                            {countGoalsForModule(moduleName)}/2 selected
                                        </div>
                                        <button
                                            onClick={() => handleDeleteModuleGoalsNeeds(moduleName)}
                                            style={{
                                                backgroundColor: '#f44336',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                padding: '4px 8px',
                                                cursor: 'pointer',
                                                fontSize: '12px'
                                            }}
                                            aria-label={`Delete ${moduleName} goals and needs`}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                                <div className="dropdown-container">
                                    <select
                                        className="goals-dropdown"
                                        onChange={(e) => handleGoalDropdownChange(e, moduleName, 0)}
                                        style={{
                                            backgroundColor: 'white',
                                            color: 'black',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                            padding: '8px 12px',
                                            width: '100%',
                                            marginBottom: '10px'
                                        }}
                                    >
                                        <option value="">Select Goal 1</option>
                                        {modulesData[moduleName]?.goals.map((goal, i) => (
                                            <option 
                                                key={`goal-option-1-${i}`} 
                                                value={goal.id}
                                                style={{ backgroundColor: 'white', color: 'black' }}
                                            >
                                                {getDescription(goal)}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className="goals-dropdown"
                                        onChange={(e) => handleGoalDropdownChange(e, moduleName, 1)}
                                        style={{
                                            backgroundColor: 'white',
                                            color: 'black',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                            padding: '8px 12px',
                                            width: '100%'
                                        }}
                                    >
                                        <option value="">Select Goal 2</option>
                                        {modulesData[moduleName]?.goals.map((goal, i) => (
                                            <option 
                                                key={`goal-option-2-${i}`} 
                                                value={goal.id}
                                                style={{ backgroundColor: 'white', color: 'black' }}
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
                                        className="needs-dropdown"
                                        onChange={(e) => handleNeedDropdownChange(e, moduleName, 0)}
                                        style={{
                                            backgroundColor: 'white',
                                            color: 'black',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                            padding: '8px 12px',
                                            width: '100%',
                                            marginBottom: '10px'
                                        }}
                                    >
                                        <option value="">Select Need 1</option>
                                        {modulesData[moduleName]?.needs.map((need, i) => (
                                            <option 
                                                key={`need-option-1-${i}`} 
                                                value={need.id}
                                                style={{ backgroundColor: 'white', color: 'black' }}
                                            >
                                                {getDescription(need)}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className="needs-dropdown"
                                        onChange={(e) => handleNeedDropdownChange(e, moduleName, 1)}
                                        style={{
                                            backgroundColor: 'white',
                                            color: 'black',
                                            border: '1px solid #ccc',
                                            borderRadius: '4px',
                                            padding: '8px 12px',
                                            width: '100%'
                                        }}
                                    >
                                        <option value="">Select Need 2</option>
                                        {modulesData[moduleName]?.needs.map((need, i) => (
                                            <option 
                                                key={`need-option-2-${i}`} 
                                                value={need.id}
                                                style={{ backgroundColor: 'white', color: 'black' }}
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
                    
                    <div className="selected-items">
                        {selectedModules.map((module, moduleIndex) => {
                            const moduleName = typeof module === 'object' ? module.name : module;
                            const moduleGoals = selectedGoals.filter(g => g.startsWith(`${moduleName}:`));
                            const moduleNeeds = selectedNeeds.filter(n => n.startsWith(`${moduleName}:`));
                            
                            if (moduleGoals.length === 0 && moduleNeeds.length === 0) {
                                return null;
                            }
                            
                            return (
                                <div key={`summary-${moduleIndex}`}>
                                    {moduleGoals.map((goal, i) => (
                                        <span key={`goal-tag-${i}`} className="selected-item">
                                            {getDisplayText(goal)}
                                            <button 
                                                onClick={() => setSelectedGoals(prev => prev.filter(g => g !== goal))}
                                                className="remove-item-btn"
                                                aria-label={`Remove ${getDisplayText(goal)}`}
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                    
                                    {moduleNeeds.map((need, i) => (
                                        <span key={`need-tag-${i}`} className="selected-item">
                                            {getDisplayText(need)}
                                            <button 
                                                onClick={() => setSelectedNeeds(prev => prev.filter(n => n !== need))}
                                                className="remove-item-btn"
                                                aria-label={`Remove ${getDisplayText(need)}`}
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            );
                        })}
                    </div>

                    {/* Additional Goals and Needs */}
                    <div className="comment-container">
                        <label htmlFor="custom-comments">Additional Goals and Needs:</label>
                        <textarea
                            id="custom-comments"
                            className="comment-input"
                            value={customComments}
                            onChange={(e) => setCustomComments(e.target.value)}
                            placeholder="Enter any additional goals or needs not listed above..."
                            rows="4"
                            style={{ backgroundColor: 'white', color: 'black' }}
                        ></textarea>
                    </div>

                    <button
                        className="submit-goals-needs"
                        onClick={handleSubmitGoalsNeeds}
                        disabled={isLoading}
                        style={{
                            backgroundColor: '#4a90e2',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '10px 16px',
                            cursor: 'pointer',
                            fontSize: '16px',
                            width: '100%',
                            marginTop: '20px'
                        }}
                    >
                        Submit
                    </button>
                </div>
            )}
        </div>
    );
};

export default GoalsNeeds;