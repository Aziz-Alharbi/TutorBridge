import React, { useState, useEffect } from 'react';

const GoalsNeeds = ({ selectedModules, studentData }) => {
    const [modulesData, setModulesData] = useState({});
    const [selectedGoals, setSelectedGoals] = useState([]);
    const [selectedNeeds, setSelectedNeeds] = useState([]);
    const [customComments, setCustomComments] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Constants
    const API_BASE_URL = 'http://localhost:8080';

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
                        
                        // Debug the response structure
                        console.log(`Module ${moduleName} data:`, data);
                        if (data.goals && data.goals.length > 0) {
                            console.log(`Example goal object structure:`, data.goals[0]);
                        }
                        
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

    // Handler for goal selection
    const handleGoalSelection = (moduleName, goal) => {
        const goalId = typeof goal === 'object' ? goal.id : goal;
        const goalText = getDescription(goal);
        const fullGoalValue = `${moduleName}:${goalId}:${goalText}`;

        // Check if the goal is already selected
        const isSelected = selectedGoals.includes(fullGoalValue);
        if (isSelected) {
            // Deselect the goal
            setSelectedGoals(prev => prev.filter(g => g !== fullGoalValue));
        } else {
            // Check if module has reached max goals (2)
            const moduleGoalsCount = countGoalsForModule(moduleName);
            if (moduleGoalsCount < 2) {
                setSelectedGoals(prev => [...prev, fullGoalValue]);
            } else {
                // Optionally show an error or prevent selection
                alert(`You can only select up to 2 goals for ${moduleName}`);
            }
        }
    };

    // Handler for need selection
    const handleNeedSelection = (moduleName, need) => {
        const needId = typeof need === 'object' ? need.id : need;
        const needText = getDescription(need);
        const fullNeedValue = `${moduleName}:${needId}:${needText}`;

        // Check if the need is already selected
        const isSelected = selectedNeeds.includes(fullNeedValue);
        if (isSelected) {
            // Deselect the need
            setSelectedNeeds(prev => prev.filter(n => n !== fullNeedValue));
        } else {
            // Check if module has reached max needs (2)
            const moduleNeedsCount = countNeedsForModule(moduleName);
            if (moduleNeedsCount < 2) {
                setSelectedNeeds(prev => [...prev, fullNeedValue]);
            } else {
                // Optionally show an error or prevent selection
                alert(`You can only select up to 2 needs for ${moduleName}`);
            }
        }
    };

    // Helper function to get display text (remove module prefix and ID)
    const getDisplayText = (value) => {
        const parts = value.split(':');
        return parts.length > 2 ? parts[2] : parts[1];
    };

    // Check if modules are selected
    const areModulesSelected = selectedModules && selectedModules.length > 0;

    // Submit handler
    const handleSubmitGoalsNeeds = async () => {
        try {
            setIsLoading(true);
            // Process selected goals and needs to format for API
            const goalSelections = selectedGoals.map(goalStr => {
                const [moduleName, goalId, goalText] = goalStr.split(':');
                return {
                    goalNeedId: parseInt(goalId),
                    customComment: ''
                };
            });

            const needSelections = selectedNeeds.map(needStr => {
                const [moduleName, needId, needText] = needStr.split(':');
                return {
                    goalNeedId: parseInt(needId),
                    customComment: ''
                };
            });

            // Combine all selections
            const allSelections = [...goalSelections, ...needSelections];

            // Add any custom comments if provided
            if (customComments.trim()) {
                allSelections.push({
                    customComment: customComments
                });
            }

            // Submit each selection to the API
            for (const selection of allSelections) {
                const response = await fetch(`${API_BASE_URL}/api/students/${studentData.id}/goals-needs`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(selection)
                });

                if (!response.ok) {
                    throw new Error('Failed to save selection');
                }
            }

            // Success message or redirect
            alert('Your goals and needs have been saved successfully!');
        } catch (err) {
            console.error('Error submitting selections:', err);
            setError('Error saving your selections. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Placeholder component for when no modules are selected
    const PlaceholderMessage = ({ icon, title, messages, className }) => (
        <div className={`placeholder-message ${className}`}>
            <div className="icon">{icon}</div>
            <h3>{title}</h3>
            {messages.map((msg, index) => (
                <p key={index}>{msg}</p>
            ))}
        </div>
    );

    // Chart wrapper (placeholder)
    const ChartWrapper = ({ chartId, chartType, data, ariaLabel }) => (
        <div className="chart-wrapper">
            {/* Placeholder for chart visualization */}
            <div>Chart Placeholder</div>
        </div>
    );

    return (
        <div className="goals-needs-container">
            {isLoading ? (
                <div className="loading-message">Loading goals and needs for your selected modules...</div>
            ) : error ? (
                <div className="error-message">{error}</div>
            ) : (
                <div className="goals-needs-controls">
                    {/* Goals Section */}
                    <div className="section-title">Select Goal (0-2 per module)</div>
                    {/* Display each module's goals separately */}
                    {selectedModules && selectedModules.map((module, moduleIndex) => {
                        const moduleName = typeof module === 'object' ? module.name : module;
                        return (
                            <div key={`module-goals-${moduleIndex}`} className="module-section">
                                <div className="module-header">
                                    <h4>Goals for {moduleName}</h4>
                                    <div className="selection-count">
                                        {countGoalsForModule(moduleName)}/2 selected
                                    </div>
                                </div>
                                <div className="goals-list">
                                    {modulesData[moduleName]?.goals.map((goal, goalIndex) => {
                                        const goalText = getDescription(goal);
                                        const fullGoalValue = `${moduleName}:${goal.id}:${goalText}`;
                                        const isSelected = selectedGoals.includes(fullGoalValue);
                                        return (
                                            <div
                                                key={`goal-${moduleIndex}-${goalIndex}`}
                                                className={`goal-item ${isSelected ? 'selected' : ''}`}
                                                onClick={() => handleGoalSelection(moduleName, goal)}
                                            >
                                                <div className="goal-text">{goalText}</div>
                                                <div className="selection-indicator">
                                                    {isSelected ? '✓' : ''}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    {/* Needs Section */}
                    <div className="section-title">Select Need (0-2 per module)</div>
                    {/* Display each module's needs separately */}
                    {selectedModules && selectedModules.map((module, moduleIndex) => {
                        const moduleName = typeof module === 'object' ? module.name : module;
                        return (
                            <div key={`module-needs-${moduleIndex}`} className="module-section">
                                <div className="module-header">
                                    <h4>Needs for {moduleName}</h4>
                                    <div className="selection-count">
                                        {countNeedsForModule(moduleName)}/2 selected
                                    </div>
                                </div>
                                <div className="needs-list">
                                    {modulesData[moduleName]?.needs.map((need, needIndex) => {
                                        const needText = getDescription(need);
                                        const fullNeedValue = `${moduleName}:${need.id}:${needText}`;
                                        const isSelected = selectedNeeds.includes(fullNeedValue);
                                        return (
                                            <div
                                            key={`need-${moduleIndex}-${needIndex}`}
                                            className={`need-item ${isSelected ? 'selected' : ''}`}
                                            onClick={() => handleNeedSelection(moduleName, need)}
                                        >
                                            <div className="need-text">{needText}</div>
                                            <div className="selection-indicator">
                                                {isSelected ? '✓' : ''}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}

                {/* Selected Goals and Needs Summary */}
                <div className="selections-summary">
                    <h4>Your Selections</h4>
                    {selectedModules && selectedModules.map((module, moduleIndex) => {
                        const moduleName = typeof module === 'object' ? module.name : module;
                        const moduleGoals = selectedGoals.filter(g => g.startsWith(`${moduleName}:`));
                        const moduleNeeds = selectedNeeds.filter(n => n.startsWith(`${moduleName}:`));
                        if (moduleGoals.length === 0 && moduleNeeds.length === 0) {
                            return null;
                        }
                        return (
                            <div key={`summary-${moduleIndex}`} className="module-summary">
                                <h5>{moduleName}</h5>
                                {moduleGoals.length > 0 && (
                                    <div className="summary-section">
                                        <div className="summary-label">Goals:</div>
                                        <div className="summary-items">
                                            {moduleGoals.map((goal, i) => (
                                                <div key={`summary-goal-${i}`} className="summary-item">
                                                    <span>{getDisplayText(goal)}</span>
                                                    <button
                                                        onClick={() => setSelectedGoals(prev => prev.filter(g => g !== goal))}
                                                        className="remove-btn"
                                                        aria-label={`Remove ${getDisplayText(goal)}`}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {moduleNeeds.length > 0 && (
                                    <div className="summary-section">
                                        <div className="summary-label">Needs:</div>
                                        <div className="summary-items">
                                            {moduleNeeds.map((need, i) => (
                                                <div key={`summary-need-${i}`} className="summary-item">
                                                    <span>{getDisplayText(need)}</span>
                                                    <button
                                                        onClick={() => setSelectedNeeds(prev => prev.filter(n => n !== need))}
                                                        className="remove-btn"
                                                        aria-label={`Remove ${getDisplayText(need)}`}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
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
                    className="submit-button"
                    onClick={handleSubmitGoalsNeeds}
                    disabled={!areModulesSelected || isLoading}
                >
                    {isLoading ? 'Saving...' : 'Submit'}
                </button>
            </div>
        )}

        {areModulesSelected && selectedGoals.length === 0 && selectedNeeds.length === 0 && !studentData?.selectionSubmitted ? (
            <PlaceholderMessage
                icon="🎯"
                title="Please Select your goals and needs"
                messages={[
                    "Use the lists above to select up to 2 goals and 2 needs per module.",
                    "Or enter your custom goals and needs in the comment box below."
                ]}
                className="needs-placeholder"
            />
        ) : areModulesSelected && !isLoading && !error ? (
            <ChartWrapper
                chartId="needsChart"
                chartType="pie"
                data={null} // You'll need to implement this
                ariaLabel="Student goals and needs chart"
            />
        ) : null}
    </div>
);
};

export default GoalsNeeds;