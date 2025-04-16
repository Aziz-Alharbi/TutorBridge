import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import ChartWrapper from "./ChartWrapper";
import PropTypes from "prop-types";

const StudentNeeds = ({
  studentData,
  needsChartLabels = [],
  needsChartData = [],
  goalsNeedsUpdate,
  chartKey,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [goalSelections, setGoalSelections] = useState([]);
  const [needSelections, setNeedSelections] = useState([]);
  const [customComments, setCustomComments] = useState("");
  const [selectionSubmitted, setSelectionSubmitted] = useState(false);
  const [chartLabels, setChartLabels] = useState(needsChartLabels);
  const [chartData, setChartData] = useState(needsChartData);
  const [deleteInProgress, setDeleteInProgress] = useState(false);
  const [studentModules, setStudentModules] = useState([]);
  const [moduleRecommendations, setModuleRecommendations] = useState([]);

  // Track chart instances to ensure proper cleanup
  const chartInstanceRef = useRef(null);

  // Track API controllers for cancellation
  const apiControllers = useRef({});

  // Generate a unique chart ID using the chartKey prop
  const uniqueChartId = useMemo(
    () =>
      `studentNeedsChart-${chartKey || Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`,
    [chartKey]
  );

  // Constants
  const API_BASE_URL = "http://localhost:8080";

  // Optimized API fetch with cancellation support
  const fetchAPI = useCallback(async (url, options = {}) => {
    // Cancel previous request for this endpoint if it exists
    if (apiControllers.current[url]) {
      apiControllers.current[url].abort();
    }

    // Create a new controller for this request
    const controller = new AbortController();
    apiControllers.current[url] = controller;

    try {
      // Add signal to request options
      const response = await fetch(url, {
        ...options,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        mode: "cors",
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      // Ignore abort errors as they are expected when cancelling
      if (err.name !== "AbortError") {
        throw err;
      }
    } finally {
      // Clean up controller reference
      delete apiControllers.current[url];
    }
  }, []);

  // Use different colors based on the chart data - memoize to prevent unnecessary re-renders
  const colorPalette = useMemo(
    () => [
      "#3498db",
      "#2ecc71",
      "#9b59b6",
      "#e74c3c",
      "#f39c12",
      "#1abc9c",
      "#e67e22",
      "#34495e",
    ],
    []
  );

  const backgroundColors = useMemo(
    () =>
      chartLabels.map((_, index) => colorPalette[index % colorPalette.length]),
    [chartLabels, colorPalette]
  );

  // Chart data configuration - memoize to prevent unnecessary re-renders
  const needsChartDataConfig = useMemo(
    () => ({
      labels: chartLabels,
      datasets: [
        {
          data: chartData,
          backgroundColor: backgroundColors,
        },
      ],
    }),
    [chartLabels, chartData, backgroundColors]
  );

  // Handler for chart creation to store reference
  const handleChartCreated = useCallback(
    (chart) => {
      // Store the chart instance in our ref
      chartInstanceRef.current = chart;
      console.log(`Chart created with ID: ${uniqueChartId}`);
    },
    [uniqueChartId]
  );

  // Cleanup chart on unmount
  useEffect(() => {
    return () => {
      // Ensure chart is destroyed when component unmounts
      if (chartInstanceRef.current) {
        console.log(`Destroying chart with ID: ${uniqueChartId}`);
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }

      // Clean up any pending API requests
      Object.values(apiControllers.current).forEach((controller) => {
        controller.abort();
      });
    };
  }, [uniqueChartId]);

  // Process updates from GoalsNeeds component - FIXED THIS SECTION
  useEffect(() => {
    if (goalsNeedsUpdate) {
      console.log("Received goals and needs update:", goalsNeedsUpdate);

      // Handle deletion operation
      if (goalsNeedsUpdate.deleted) {
        console.log("Processing deletion update from GoalsNeeds component");
        // Clear all data in StudentNeeds when GoalsNeeds data is deleted
        setGoalSelections([]);
        setNeedSelections([]);
        setCustomComments("");
        setSelectionSubmitted(false);
        setChartLabels(needsChartLabels);
        setChartData(needsChartData);
        // Clear any error state
        setError(null);
        return;
      }

      // Update selections from GoalsNeeds component for regular updates
      if (goalsNeedsUpdate.goals) setGoalSelections(goalsNeedsUpdate.goals);
      if (goalsNeedsUpdate.needs) setNeedSelections(goalsNeedsUpdate.needs);
      if (goalsNeedsUpdate.customComments !== undefined)
        setCustomComments(goalsNeedsUpdate.customComments);

      // FIXED: Determine if we have data more reliably
      const hasData = Boolean(
        (goalsNeedsUpdate.goals && goalsNeedsUpdate.goals.length > 0) ||
          (goalsNeedsUpdate.needs && goalsNeedsUpdate.needs.length > 0) ||
          (goalsNeedsUpdate.customComments &&
            goalsNeedsUpdate.customComments.trim() !== "") ||
          goalsNeedsUpdate.hasData === true
      );

      // FIXED: Always set selectionSubmitted based on hasData
      console.log("Setting selectionSubmitted to:", hasData);
      setSelectionSubmitted(hasData);

      // FIXED: Update chart data if there are selections
      if (
        (goalsNeedsUpdate.goals && goalsNeedsUpdate.goals.length > 0) ||
        (goalsNeedsUpdate.needs && goalsNeedsUpdate.needs.length > 0)
      ) {
        const newLabels = [
          ...(goalsNeedsUpdate.goals || []),
          ...(goalsNeedsUpdate.needs || []),
        ];
        if (newLabels.length > 0) {
          console.log("Updating chart with new labels:", newLabels);
          setChartLabels(newLabels);
          // Distribute chart data evenly
          setChartData(Array(newLabels.length).fill(100 / newLabels.length));
        } else if (!hasData) {
          // Only use original chart data if we don't have any data at all
          setChartLabels(needsChartLabels);
          setChartData(needsChartData);
        }
      }

      // Clear any error state since we have data from the parent
      setError(null);
    }
  }, [goalsNeedsUpdate, needsChartLabels, needsChartData]);

  // Fetch student's goals and needs
  useEffect(() => {
    // Skip the fetch if we already have data from goalsNeedsUpdate
    if (
      goalsNeedsUpdate &&
      (goalsNeedsUpdate.hasData === true ||
        (goalsNeedsUpdate.goals && goalsNeedsUpdate.goals.length > 0) ||
        (goalsNeedsUpdate.needs && goalsNeedsUpdate.needs.length > 0) ||
        (goalsNeedsUpdate.customComments &&
          goalsNeedsUpdate.customComments.trim() !== ""))
    ) {
      console.log("Using data from goalsNeedsUpdate, skipping fetch");
      return;
    }

    const fetchStudentGoalsNeeds = async () => {
      if (!studentData || deleteInProgress) return;

      setIsLoading(true);
      setError(null);

      try {
        // Get student ID from various sources - prioritize localStorage
        let studentId =
          localStorage.getItem("selectedStudentId") ||
          localStorage.getItem("selectedStudentId");

        if (!studentId && studentData?.id) {
          studentId = studentData.id;
        }

        if (!studentId) {
          console.log(
            "Could not determine student ID, using fallback data from props"
          );
          setSelectionSubmitted(false);
          throw new Error("Could not determine student ID");
        }

        console.log(`Fetching goals and needs for student ID: ${studentId}`);

        // Use our optimized fetch function
        const data = await fetchAPI(
          `${API_BASE_URL}/api/students/${studentId}/goals-needs?_=${Date.now()}`
        );

        console.log("Received student goals and needs datadada:", data);

        if (data && Array.isArray(data) && data.length > 0) {
          // Process goals and needs
          const goals = [];
          const needs = [];
          let comments = "";

          // Extract data from the API response
          data.forEach((item) => {
            if (item.goalNeed) {
              // If goalNeed is present, extract its type and description
              if (
                item.goalNeed.type &&
                item.goalNeed.type.toLowerCase() === "goal"
              ) {
                goals.push(
                  item.goalNeed.description || item.goalNeed.name || "Goal"
                );
              } else if (
                item.goalNeed.type &&
                item.goalNeed.type.toLowerCase() === "need"
              ) {
                needs.push(
                  item.goalNeed.description || item.goalNeed.name || "Need"
                );
              }
            } else if (item.type) {
              // Alternative data structure
              if (item.type.toLowerCase() === "goal") {
                goals.push(item.description || item.name || "Goal");
              } else if (item.type.toLowerCase() === "need") {
                needs.push(item.description || item.name || "Need");
              }
            }

            // Get custom comment if available
            if (item.customComment && item.customComment.trim() !== "") {
              comments = item.customComment;
            }
          });

          console.log("Processed goals:", goals);
          console.log("Processed needs:", needs);

          // Update state with the extracted data
          setGoalSelections(goals);
          setNeedSelections(needs);
          setCustomComments(comments);

          // Set selectionSubmitted to true if we have any goals, needs, or comments
          const hasData =
            goals.length > 0 || needs.length > 0 || comments.trim() !== "";
          console.log(
            "Setting selectionSubmitted to",
            hasData,
            "based on API data"
          );
          setSelectionSubmitted(hasData);

          // Update chart data
          const newLabels = [...goals, ...needs];
          if (newLabels.length > 0) {
            setChartLabels(newLabels);
            setChartData(Array(newLabels.length).fill(100 / newLabels.length));
          } else {
            // If no goals or needs were found, use the original chart data
            setChartLabels(needsChartLabels);
            setChartData(needsChartData);
          }

          // If we have goals and needs, also fetch module recommendations
          if (goals.length > 0 || needs.length > 0) {
            getModuleRecommendations(studentId, goals, needs);
          }
        } else {
          // No selections found, fallback to props
          setGoalSelections(studentData.goalSelections || []);
          setNeedSelections(studentData.needSelections || []);
          setCustomComments(studentData.customComments || "");

          // Set selectionSubmitted based on whether we have data from props
          const hasPropsData =
            (studentData.goalSelections &&
              studentData.goalSelections.length > 0) ||
            (studentData.needSelections &&
              studentData.needSelections.length > 0) ||
            (studentData.customComments &&
              studentData.customComments.trim() !== "") ||
            studentData.selectionSubmitted === true;
          console.log(
            "Setting selectionSubmitted to",
            hasPropsData,
            "based on props data"
          );
          setSelectionSubmitted(hasPropsData);

          // Use the original chart data
          setChartLabels(needsChartLabels);
          setChartData(needsChartData);
        }

        // Clear any error state since fetch succeeded
        setError(null);
      } catch (err) {
        console.log("Error fetching student goals and needs:", err.message);
        setError(err.message);

        // Fall back to studentData props
        setGoalSelections(studentData.goalSelections || []);
        setNeedSelections(studentData.needSelections || []);
        setCustomComments(studentData.customComments || "");

        // Set selectionSubmitted based on props data when API fails
        const hasData =
          (studentData.goalSelections &&
            studentData.goalSelections.length > 0) ||
          (studentData.needSelections &&
            studentData.needSelections.length > 0) ||
          (studentData.customComments &&
            studentData.customComments.trim() !== "") ||
          studentData.selectionSubmitted === true;

        console.log(
          "Setting selectionSubmitted to",
          hasData,
          "after API error"
        );
        setSelectionSubmitted(hasData);

        // Use the original chart data
        setChartLabels(needsChartLabels);
        setChartData(needsChartData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentGoalsNeeds();
  }, [
    fetchAPI,
    studentData,
    needsChartLabels,
    needsChartData,
    deleteInProgress,
    goalsNeedsUpdate,
  ]);

  // FIXED: Add effect to log selection status changes for debugging
  useEffect(() => {
    console.log("Selection submitted status changed to:", selectionSubmitted);
    console.log("Current chart labels:", chartLabels);
    console.log("Current goals:", goalSelections);
    console.log("Current needs:", needSelections);
  }, [selectionSubmitted, chartLabels, goalSelections, needSelections]);

  // Function to fetch student modules
  const fetchStudentModules = useCallback(
    async (studentId) => {
      try {
        const modules = await fetchAPI(
          `${API_BASE_URL}/api/student-modules/student/${studentId}`
        );
        setStudentModules(modules);
        return modules;
      } catch (error) {
        console.error("Error fetching student modules:", error);
        setError(error.message);
        return [];
      }
    },
    [fetchAPI]
  );

  // Function to get module recommendations based on goals and needs
  const getModuleRecommendations = useCallback(
    async (studentId, goals, needs) => {
      try {
        const recommendations = await fetchAPI(
          `${API_BASE_URL}/api/modules/recommendations`,
          {
            method: "POST",
            body: JSON.stringify({
              studentId,
              goals,
              needs,
            }),
          }
        );
        setModuleRecommendations(recommendations);
        return recommendations;
      } catch (error) {
        console.error("Error getting module recommendations:", error);
        setError(error.message);
        return [];
      }
    },
    [fetchAPI]
  );

  return (
    <div className="card student-needs-card">
      <div className="header-container">
        <h3 className="title">Student Needs</h3>
      </div>

      {isLoading ? (
        <div className="loading-message">
          Loading student goals and needs...
        </div>
      ) : selectionSubmitted ? (
        <div className="student-needs-content">
          {/* Chart legend display */}
          <div className="chart-legend-container">
            {chartLabels.map((label, index) => (
              <div key={index} className="chart-legend-item">
                <span
                  className="legend-color"
                  style={{ backgroundColor: backgroundColors[index] }}
                ></span>
                <span className="legend-label">{label}</span>
              </div>
            ))}
          </div>

          {/* Chart container */}
          <div className="chart-container">
            <ChartWrapper
              chartId={uniqueChartId}
              chartType="pie"
              data={needsChartDataConfig}
              ariaLabel="Student needs chart"
              onChartRef={handleChartCreated}
            />
          </div>

          {/* Selected Goals Section */}
          {goalSelections && goalSelections.length > 0 && (
            <div className="selected-goals-section">
              <h4 className="section-title">Selected Goals</h4>
              <div className="goals-list">
                {goalSelections.map((goal, index) => (
                  <div key={index} className="goal-item">
                    {goal}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Display selected modules */}
          {studentData.selectedModules &&
            studentData.selectedModules.length > 0 && (
              <div className="selected-modules-section">
                <h4 className="section-title">Selected Modules</h4>
                <div className="modules-list">
                  {studentData.selectedModules.map((module, index) => (
                    <div key={index} className="module-item">
                      {module}
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Display current student modules from API if available */}
          {studentModules && studentModules.length > 0 && (
            <div className="selected-modules-section">
              <h4 className="section-title">Current Modules</h4>
              <div className="modules-list">
                {studentModules.map((moduleEntry, index) => (
                  <div key={index} className="module-item">
                    {moduleEntry.module?.name || `Module ${index + 1}`}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Display needs */}
          {needSelections && needSelections.length > 0 && (
            <div className="selected-needs-section">
              <h4 className="section-title">Selected Needs</h4>
              <div className="needs-list">
                {needSelections.map((need, index) => (
                  <div key={index} className="need-item">
                    {need}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Display additional comments */}
          {customComments && customComments.trim() !== "" && (
            <div className="comments-section">
              <h4 className="section-title">Additional Comments</h4>
              <p className="comments-text">{customComments}</p>
            </div>
          )}

          {/* Add module recommendations section */}
          {moduleRecommendations.length > 0 && (
            <div className="module-recommendations-section">
              <h4 className="section-title">Recommended Modules</h4>
              <div className="recommendations-list">
                {moduleRecommendations.map((module, index) => (
                  <div key={index} className="recommendation-item">
                    <h5>{module.name}</h5>
                    <p>{module.description}</p>
                    <button
                      className="add-module-btn"
                      onClick={() => {
                        // Handle adding module to student's modules
                        const addModule = async () => {
                          try {
                            const studentId =
                              localStorage.getItem("userId") ||
                              localStorage.getItem("selectedStudentId") ||
                              studentData.id;

                            if (!studentId) {
                              throw new Error("Could not determine student ID");
                            }

                            await fetchAPI(
                              `${API_BASE_URL}/api/student-modules/student/${studentId}`,
                              {
                                method: "POST",
                                body: JSON.stringify({
                                  module: {
                                    id: module.id,
                                  },
                                }),
                              }
                            );

                            // Refresh modules list
                            await fetchStudentModules(studentId);
                          } catch (error) {
                            console.error("Error adding module:", error);
                            setError(error.message);
                          }
                        };
                        addModule();
                      }}
                    >
                      Add Module
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="needs-placeholder">
          <div className="placeholder-icon">📋</div>
          <h2 className="placeholder-title">No Student Selections</h2>
          <p className="placeholder-text">
            The student has not selected their goals and needs yet.
          </p>
          <p className="placeholder-text">
            This section will update once the student submits their selections.
          </p>
        </div>
      )}

      <style>{`
        .student-needs-card {
          background-color: white;
          border-radius: 8px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
          padding: 18px;
          height: 100%;
          min-height: 220px;
          display: flex;
          flex-direction: column;
          position: relative;
          border: 1px solid rgba(0, 0, 0, 0.03);
        }

        .header-container {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          margin-bottom: 20px;
          text-align: left;
        }

        .title {
          margin: 0;
          color: #333;
          font-size: 22px;
          font-weight: 600;
        }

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
          background-color: #fdecea;
        }

        .student-needs-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          flex: 1;
        }

        .chart-legend-container {
          display: flex;
          justify-content: flex-start;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 5px;
          align-self: flex-start;
          width: 100%;
        }

        .chart-legend-item {
          display: flex;
          align-items: center;
          margin-right: 15px;
          margin-bottom: 8px;
        }

        .legend-color {
          width: 16px;
          height: 16px;
          border-radius: 3px;
          margin-right: 8px;
        }

        .legend-label {
          font-size: 14px;
          color: #333;
        }

        .chart-container {
          width: 100%;
          display: flex;
          justify-content: center;
          height: 220px;
          position: relative;
        }

        .chart-container canvas {
          max-height: 220px;
        }

        .selected-goals-section,
        .selected-modules-section,
        .selected-needs-section,
        .comments-section {
          width: 100%;
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 15px;
        }

        .section-title {
          color: #2c3e50;
          margin-top: 0;
          margin-bottom: 12px;
          font-size: 18px;
          font-weight: 600;
          text-align: left;
        }

        .goals-list,
        .modules-list,
        .needs-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .goal-item {
          display: inline-block;
          background-color: #e8f4fd;
          color: #2980b9;
          border-radius: 4px;
          padding: 8px 12px;
          font-size: 14px;
          border-left: 3px solid #3498db;
        }

        .module-item {
          display: inline-block;
          background-color: #e8f4fd;
          color: #2980b9;
          border-radius: 4px;
          padding: 8px 12px;
          font-size: 14px;
        }

        .need-item {
          display: inline-block;
          background-color: #e8f8f5;
          color: #27ae60;
          border-radius: 4px;
          padding: 8px 12px;
          font-size: 14px;
          border-left: 3px solid #2ecc71;
        }

        .comments-text {
          white-space: pre-line;
          color: #555;
          line-height: 1.5;
          margin: 0;
          font-size: 14px;
        }

        .needs-placeholder {
          background-color: #f5f7fa;
          padding: 60px 20px;
          border-radius: 8px;
          text-align: center;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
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

        .module-recommendations-section {
          margin-top: 20px;
          padding: 15px;
          background-color: #f8f9fa;
          border-radius: 8px;
        }

        .recommendations-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 15px;
          margin-top: 10px;
        }

        .recommendation-item {
          background-color: white;
          padding: 15px;
          border-radius: 6px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .recommendation-item h5 {
          margin: 0 0 10px 0;
          color: #2c3e50;
        }

        .recommendation-item p {
          margin: 0 0 15px 0;
          color: #666;
          font-size: 14px;
        }

        .add-module-btn {
          background-color: #3498db;
          color: white;
          border: none;
          padding: 8px 15px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          transition: background-color 0.2s;
        }

        .add-module-btn:hover {
          background-color: #2980b9;
        }
      `}</style>
    </div>
  );
};

// Add PropTypes validation to fix linter errors
StudentNeeds.propTypes = {
  studentData: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    goalSelections: PropTypes.array,
    needSelections: PropTypes.array,
    customComments: PropTypes.string,
    selectionSubmitted: PropTypes.bool,
    selectedModules: PropTypes.array,
  }),
  needsChartLabels: PropTypes.array,
  needsChartData: PropTypes.array,
  goalsNeedsUpdate: PropTypes.shape({
    goals: PropTypes.array,
    needs: PropTypes.array,
    customComments: PropTypes.string,
    hasData: PropTypes.bool,
    deleted: PropTypes.bool,
  }),
  chartKey: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default React.memo(StudentNeeds);
