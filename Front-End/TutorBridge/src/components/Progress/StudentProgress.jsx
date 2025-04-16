import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import ChartWrapper from "./ChartWrapper";
import { letterGradeToNumeric } from "./GradeForm";

const StudentProgress = ({ studentData, selectedModules }) => {
  const [showProgressDetails, setShowProgressDetails] = useState(false);
  const [moduleDetails, setModuleDetails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [gradesData, setGradesData] = useState({
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: "#3498db",
        borderColor: "#2980b9",
        borderWidth: 1,
      },
    ],
  });
  const [gradesAvailable, setGradesAvailable] = useState(false);
  const [studentGoalsNeeds, setStudentGoalsNeeds] = useState(null);
  const [moduleInfoCache, setModuleInfoCache] = useState({});

  // Store API controllers for cancellation
  const apiControllers = useRef({});

  // Student ID mapping - moved outside component body
  const studentIdMap = {
    Alice: 1,
    Bob: 2,
    Charlie: 3,
    Dave: 4,
  };

  // Get student ID once - memoized to prevent recalculations
  const studentId = localStorage.getItem("selectedStudentId");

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

  // Cache module info for later lookup
  const cacheModuleInfo = useCallback((moduleInfo) => {
    if (moduleInfo && moduleInfo.id && moduleInfo.name) {
      setModuleInfoCache((prev) => ({
        ...prev,
        [moduleInfo.name]: moduleInfo,
      }));
    }
  }, []);

  // Get module ID from cache or API (batch request all modules at once instead of one by one)
  const getModuleIds = useCallback(
    async (moduleNames) => {
      const result = {};
      const modulesToFetch = [];

      // Check cache first
      for (const name of moduleNames) {
        if (moduleInfoCache[name]) {
          result[name] = moduleInfoCache[name].id;
        } else {
          modulesToFetch.push(name);
        }
      }

      // Only fetch what's not in cache
      if (modulesToFetch.length > 0) {
        try {
          // Use a single API call to get all modules
          const allModules = await fetchAPI(
            `http://localhost:8080/api/modules`
          );

          if (Array.isArray(allModules)) {
            // Update cache and result with all modules
            for (const module of allModules) {
              cacheModuleInfo(module);

              // If this is one of the modules we're looking for, add to result
              if (modulesToFetch.includes(module.name)) {
                result[module.name] = module.id;
              }
            }
          }
        } catch (err) {
          // Silent error handling and continue with partial data
        }
      }

      return result;
    },
    [fetchAPI, moduleInfoCache, cacheModuleInfo]
  );

  // Fetch student's goals and needs
  useEffect(() => {
    if (!selectedModules || selectedModules.length === 0 || !studentId) {
      return;
    }

    const fetchStudentGoalsNeeds = async () => {
      try {
        const data = await fetchAPI(
          `http://localhost:8080/api/students/${studentId}/goals-needs?_=${Date.now()}`
        );
        setStudentGoalsNeeds(data);
      } catch (err) {
        // Silent fail - use fallback values from props
      }
    };

    fetchStudentGoalsNeeds();

    // Cleanup function will cancel any pending requests
    return () => {
      Object.values(apiControllers.current).forEach((controller) => {
        controller.abort();
      });
    };
  }, [fetchAPI, studentId, selectedModules]);

  // Fetch module details - optimized to use a single API call
  useEffect(() => {
    console.log("StudentProgressmounted", selectedModules);
    console.log("StudentProgressmounted", studentData);

    if (!selectedModules || selectedModules.length === 0 || !studentId) {
      setModuleDetails([]);
      return;
    }

    const fetchModuleDetails = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Single API call for all module details
        const data = await fetchAPI(
          `http://localhost:8080/api/student-modules/student/${studentId}`
        );

        if (Array.isArray(data)) {
          // Map the API data to match our component's expected format
          const details = selectedModules.map((moduleName) => {
            // Find the matching module from the API response
            const moduleData = data.find((m) => m.module?.name === moduleName);

            return {
              name: moduleName,
              progress: moduleData ? moduleData.progress : 0,
              description:
                moduleData?.module?.description ||
                `Description for ${moduleName}`,
            };
          });

          setModuleDetails(details);
        }
      } catch (err) {
        setError(err.message);

        // Fallback to any data we might have in the studentData prop
        if (studentData?.moduleDetails) {
          setModuleDetails(studentData.moduleDetails);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchModuleDetails();
  }, [fetchAPI, studentId, selectedModules, studentData?.moduleDetails]);

  // Update grades data when studentData changes
  useEffect(() => {
    if (!selectedModules || selectedModules.length === 0) {
      // Reset grades data when no modules are selected
      setGradesData({
        labels: [],
        datasets: [
          {
            data: [],
            backgroundColor: "#3498db",
            borderColor: "#2980b9",
            borderWidth: 1,
          },
        ],
      });
      setGradesAvailable(false);
      return;
    }

    // Use the selectedModules for labels
    const moduleLabels = [...selectedModules];
    let numericGrades = [];
    let hasGrades = false;

    // If we have letter grades, convert them to numeric values
    if (
      studentData?.letterGrades &&
      Object.keys(studentData.letterGrades).length > 0
    ) {
      numericGrades = moduleLabels.map((moduleName) => {
        const letterGrade = studentData.letterGrades[moduleName];
        return letterGrade ? letterGradeToNumeric[letterGrade] || 0 : 0;
      });
      hasGrades = numericGrades.some((grade) => grade > 0);
    }
    // If we have numeric grades directly, use those
    else if (studentData?.grades && studentData.grades.length > 0) {
      numericGrades = [...studentData.grades];
      while (numericGrades.length < moduleLabels.length) {
        numericGrades.push(0);
      }
      hasGrades = numericGrades.some((grade) => grade > 0);
    }

    // Update grades availability status
    setGradesAvailable(hasGrades || studentData?.gradesSubmitted);

    // Update grades chart data
    setGradesData({
      labels: moduleLabels,
      datasets: [
        {
          data: numericGrades,
          backgroundColor: "#3498db",
          borderColor: "#2980b9",
          borderWidth: 1,
        },
      ],
    });
  }, [selectedModules, studentData]);

  // Fetch grades data with optimized approach to avoid nested API calls - use for API fallback
  const fetchGradesData = useCallback(async () => {
    if (!selectedModules || selectedModules.length === 0 || !studentId) {
      return;
    }

    try {
      // 1. Fetch all grades in a single request
      const gradesResponse = await fetchAPI(
        `http://localhost:8080/api/grades/student/${studentId}?_=${Date.now()}`
      );

      // 2. Get all module IDs in a single optimized request or from cache
      const moduleIdMap = await getModuleIds(selectedModules);

      if (
        Array.isArray(gradesResponse) &&
        gradesResponse.length > 0 &&
        Object.keys(moduleIdMap).length > 0
      ) {
        // Process grades for all modules at once
        const filteredGrades = [];
        const moduleLabels = [];
        let foundAnyGrades = false;

        for (const moduleName of selectedModules) {
          const moduleId = moduleIdMap[moduleName];

          if (moduleId) {
            // Find the grade for this module
            const gradeEntry = gradesResponse.find(
              (g) => g.moduleId === moduleId
            );

            if (gradeEntry) {
              // Convert letter grade to numeric value for chart
              filteredGrades.push(
                letterGradeToNumeric[gradeEntry.letterGrade] || 0
              );
              foundAnyGrades = true;
            } else {
              filteredGrades.push(0); // No grade found
            }

            moduleLabels.push(moduleName);
          } else {
            // Module ID not found
            filteredGrades.push(0);
            moduleLabels.push(moduleName);
          }
        }

        // Update grades availability status
        setGradesAvailable(foundAnyGrades);

        // Update grades chart data
        setGradesData({
          labels: moduleLabels,
          datasets: [
            {
              data: filteredGrades,
              backgroundColor: "#3498db",
              borderColor: "#2980b9",
              borderWidth: 1,
            },
          ],
        });
      }
    } catch (err) {
      console.error("Error fetching grades data:", err);
    }
  }, [fetchAPI, getModuleIds, studentId, selectedModules]);

  // Use API as fallback if we don't have grades in studentData
  useEffect(() => {
    if (
      (!studentData?.grades || !studentData?.gradesSubmitted) &&
      selectedModules?.length > 0
    ) {
      fetchGradesData();
    }
  }, [
    fetchGradesData,
    selectedModules,
    studentData?.grades,
    studentData?.gradesSubmitted,
  ]);

  // Grades chart configurations - memoized to prevent recreating on every render
  const gradeOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          title: {
            display: true,
            text: "Grade (%)",
          },
        },
        x: {
          title: {
            display: true,
            text: "Module",
          },
        },
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const numericValue = context.raw || 0;
              const letterGrade =
                Object.keys(letterGradeToNumeric).find(
                  (key) => letterGradeToNumeric[key] === numericValue
                ) || "";
              return `Grade: ${letterGrade} (${numericValue}%)`;
            },
          },
        },
      },
    }),
    []
  );

  // Needs chart configurations - memoized
  const needsOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
          labels: {
            boxWidth: 12,
            padding: 15,
            font: {
              size: 12,
            },
          },
        },
      },
    }),
    []
  );

  // Color palette - moved out of render path
  const colorPalette = [
    "#3498db",
    "#2ecc71",
    "#9b59b6",
    "#e74c3c",
    "#f39c12",
    "#1abc9c",
    "#e67e22",
    "#34495e",
  ];

  // Memoize comment processing to avoid recalculation on each render
  const { customComments, hasAdditionalComments } = useMemo(() => {
    const comments =
      studentGoalsNeeds?.customComment || studentData?.customComments || "";
    return {
      customComments: comments,
      hasAdditionalComments: comments && comments.trim() !== "",
    };
  }, [studentGoalsNeeds?.customComment, studentData?.customComments]);

  // Memoize goal and need selections from API data or props
  const { goalSelections, needSelections } = useMemo(() => {
    // Process student goals and needs data
    const goals = [];
    const needs = [];

    // Use data from API if available
    if (studentGoalsNeeds) {
      if (Array.isArray(studentGoalsNeeds)) {
        // Extract data from array format
        studentGoalsNeeds.forEach((item) => {
          if (item.goalNeed) {
            if (item.goalNeed.type === "goal") {
              goals.push(item.goalNeed.description);
            } else if (item.goalNeed.type === "need") {
              needs.push(item.goalNeed.description);
            }
          }
        });
      } else if (studentGoalsNeeds.goals && studentGoalsNeeds.needs) {
        // Extract from object format
        goals.push(...studentGoalsNeeds.goals);
        needs.push(...studentGoalsNeeds.needs);
      }
    }

    // Fallback to props if needed
    return {
      goalSelections:
        goals.length > 0 ? goals : studentData?.goalSelections || [],
      needSelections:
        needs.length > 0 ? needs : studentData?.needSelections || [],
    };
  }, [
    studentGoalsNeeds,
    studentData?.goalSelections,
    studentData?.needSelections,
  ]);

  // Check if we have goals or needs data
  const hasGoalsOrNeeds =
    goalSelections.length > 0 || needSelections.length > 0;

  // Memoize chart data for needs pie chart
  const needsChartConfig = useMemo(() => {
    const combinedLabels = [...goalSelections, ...needSelections];

    if (combinedLabels.length === 0) {
      return null;
    }

    return {
      labels: combinedLabels,
      datasets: [
        {
          data: Array(combinedLabels.length).fill(100 / combinedLabels.length),
          backgroundColor: combinedLabels.map(
            (_, index) => colorPalette[index % colorPalette.length]
          ),
        },
      ],
    };
  }, [goalSelections, needSelections, colorPalette]);

  return (
    <div className="card progress-card">
      <div className="progress-header">
        <h3>Student Progress</h3>
        <button
          className={`details-toggle ${showProgressDetails ? "active" : ""}`}
          onClick={() => setShowProgressDetails(!showProgressDetails)}
          aria-label={showProgressDetails ? "Hide details" : "Show details"}
        >
          <span className="toggle-icon">{showProgressDetails ? "▲" : "▼"}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="loading-message">
          <div className="loading-spinner"></div>
          <p>Loading student progress data...</p>
        </div>
      ) : error ? (
        <div className="error-message">
          <div className="error-icon">⚠️</div>
          <p>Error loading data: {error}</p>
        </div>
      ) : selectedModules && selectedModules.length > 0 ? (
        <>
          {/* Module Cards Display */}
          <div className={`modules-grid modules-${selectedModules.length}`}>
            {selectedModules.map((moduleName, index) => {
              // Find this module in our fetched details array
              const moduleData = moduleDetails.find(
                (m) => m.name === moduleName
              ) || {
                progress: 0,
                description: `Description for ${moduleName}`,
              };

              return (
                <div
                  key={index}
                  className={`module-card ${index === 1 ? "highlight" : ""}`}
                >
                  <h4 className="module-title">Module {index + 1}</h4>
                  <div className="module-score">{moduleData.progress}</div>
                  <div className="module-name">{moduleName}</div>
                  <div className="module-progress-container">
                    <div
                      className="module-progress-bar"
                      style={{ width: `${moduleData.progress}%` }}
                      aria-valuenow={moduleData.progress}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dashboard-grid">
            {/* Grades Section */}
            <div className="dashboard-section grades-section">
              <h4>Module Grades</h4>
              {gradesAvailable ||
              (studentData && studentData.gradesSubmitted) ? (
                <div className="grades-chart-container">
                  <ChartWrapper
                    chartId="gradesChart"
                    chartType="bar"
                    data={gradesData}
                    options={gradeOptions}
                    ariaLabel="Student grades chart"
                  />
                </div>
              ) : (
                <div className="placeholder-message placeholder-mini-message">
                  <div className="icon grades-icon">📊</div>
                  <p className="placeholder-title">Grades not available yet</p>
                  <p className="placeholder-desc">
                    No grades have been uploaded for this student.
                  </p>
                </div>
              )}
            </div>

            {/* Goals and Needs Section */}
            <div className="dashboard-section needs-section">
              <h4>Goals & Needs</h4>
              {hasGoalsOrNeeds && needsChartConfig ? (
                <div className="needs-chart-container">
                  <ChartWrapper
                    chartId="needsOverviewChart"
                    chartType="pie"
                    data={needsChartConfig}
                    options={needsOptions}
                    ariaLabel="Student goals and needs chart"
                  />
                </div>
              ) : (
                <div className="placeholder-message placeholder-mini-message">
                  <div className="icon needs-icon">🎯</div>
                  <p className="placeholder-title">
                    No goals or needs selected
                  </p>
                  <p className="placeholder-desc">
                    Student has not set any goals or needs.
                  </p>
                </div>
              )}
            </div>

            {/* Additional Comments Section */}
            {hasAdditionalComments && (
              <div className="dashboard-section additional-comments-dashboard">
                <h4>Student's Additional Comments</h4>
                <div className="comments-content">{customComments}</div>
              </div>
            )}
          </div>

          {/* Details Section - shown when expanded */}
          <div
            className={`progress-details-section ${
              showProgressDetails ? "expanded" : ""
            }`}
          >
            <div className="details-content">
              <h4>Module Progress Breakdown</h4>
              <div className="module-progress-list">
                {moduleDetails.map((module, index) => (
                  <div key={index} className="module-progress-item">
                    <div className="module-info">
                      <span className="module-name">{module.name}</span>
                      <span className="module-description">
                        {module.description}
                      </span>
                    </div>
                    <div
                      className="module-progress-bar-container"
                      tabIndex="0"
                      aria-label={`${module.name} progress: ${module.progress}%`}
                    >
                      <div
                        className="module-progress-bar"
                        style={{ width: `${module.progress}%` }}
                      ></div>
                      <span className="module-progress-percentage">
                        {module.progress}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Display Goals and Needs if available */}
              <div className="selected-items-container">
                {goalSelections.length > 0 && (
                  <div className="selected-goals-section">
                    <h4>Selected Goals</h4>
                    <ul className="selected-items-list">
                      {goalSelections.map((goal, index) => (
                        <li key={index} className="selected-goal-item">
                          {goal}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {needSelections.length > 0 && (
                  <div className="selected-needs-section">
                    <h4>Selected Needs</h4>
                    <ul className="selected-items-list">
                      {needSelections.map((need, index) => (
                        <li key={index} className="selected-need-item">
                          {need}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {hasAdditionalComments && (
                  <div className="additional-comments-section">
                    <h4>Additional Comments</h4>
                    <div className="comments-content">{customComments}</div>
                  </div>
                )}
              </div>

              {/* Tutor-specific section with recommendations */}
              <div className="action-recommendations">
                <h4>Recommended Actions</h4>
                <ul>
                  <li>
                    Schedule a consultation with the student to discuss progress
                  </li>
                  {moduleDetails.length > 0 && (
                    <li>
                      Provide additional resources for{" "}
                      {
                        moduleDetails.reduce((a, b) =>
                          a.progress < b.progress ? a : b
                        ).name
                      }
                    </li>
                  )}
                  <li>
                    Set up a group study session focusing on challenging areas
                  </li>
                  {needSelections.length > 0 && (
                    <li>
                      Address student's specific need: {needSelections[0]}
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </>
      ) : (
        // Placeholder message with professional text for tutors
        <div className="placeholder-message full-placeholder">
          <div className="icon calendar-icon">📊</div>
          <h4>Awaiting Module Selection</h4>
          <p>
            Student progress data will be displayed once module selections have
            been submitted. Please direct the student to complete their module
            selections to view progress analytics.
          </p>
        </div>
      )}

      <style jsx>{`
        /* Base Card Styles */
        .progress-card {
          margin-bottom: 20px;
          background-color: #fff;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          position: relative;
          transition: all 0.3s ease;
        }

        /* Header Styles */
        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
          background-color: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }

        .progress-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: #2c3e50;
        }

        /* Toggle Button Styles */
        .details-toggle {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 36px;
          height: 36px;
          background-color: #5f85db;
          color: white;
          border: none;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        }

        .details-toggle:hover {
          background-color: #4a6baa;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        .details-toggle.active {
          background-color: #3c5a99;
        }

        .toggle-icon {
          font-size: 14px;
          line-height: 1;
        }

        /* Loading and Error States */
        .loading-message,
        .error-message {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          margin: 20px;
          border-radius: 8px;
          text-align: center;
        }

        .loading-message {
          background-color: #f8f9fa;
        }

        .error-message {
          background-color: #fef2f2;
          border: 1px solid #fee2e2;
          color: #ef4444;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(0, 0, 0, 0.1);
          border-left-color: #5f85db;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 15px;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .error-icon {
          font-size: 32px;
          margin-bottom: 15px;
        }

        /* Module Grid Layout */
        .modules-grid {
          display: grid;
          gap: 20px;
          padding: 24px;
          transition: all 0.3s ease;
        }

        .modules-1 {
          grid-template-columns: 1fr;
          max-width: 400px;
          margin: 0 auto;
        }

        .modules-2 {
          grid-template-columns: repeat(2, 1fr);
        }

        .modules-3 {
          grid-template-columns: repeat(3, 1fr);
        }

        /* Module Card Styles */
        .module-card {
          position: relative;
          background-color: #f8f9fa;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          display: flex;
          flex-direction: column;
          transition: all 0.3s ease;
          overflow: hidden;
          border: 1px solid #e9ecef;
        }

        .module-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
        }

        .module-card.highlight {
          border-color: #5f85db;
        }

        .module-card.highlight::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background-color: #5f85db;
        }

        .module-title {
          margin-top: 0;
          margin-bottom: 16px;
          font-size: 16px;
          color: #6c757d;
          font-weight: 500;
        }

        .module-score {
          font-size: 42px;
          font-weight: 700;
          margin-bottom: 12px;
          color: #2c3e50;
          line-height: 1;
        }

        .module-name {
          color: #212529;
          margin-bottom: 20px;
          font-size: 18px;
          font-weight: 600;
          line-height: 1.4;
        }

        .module-progress-container {
          height: 8px;
          background-color: #e9ecef;
          border-radius: 10px;
          overflow: hidden;
          margin-top: auto;
        }

        .module-progress-bar {
          height: 100%;
          background: linear-gradient(to right, #5f85db, #90b8f8);
          border-radius: 10px;
          transition: width 0.8s ease-in-out;
        }

        /* Dashboard Grid */
        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px;
          padding: 0 24px 24px 24px;
        }

        .dashboard-section {
          background-color: #fff;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          border: 1px solid #e9ecef;
          transition: all 0.3s ease;
        }

        .dashboard-section:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .dashboard-section h4 {
          margin-top: 0;
          margin-bottom: 16px;
          font-size: 18px;
          color: #2c3e50;
          font-weight: 600;
          border-bottom: 2px solid #f1f3f5;
          padding-bottom: 10px;
          position: relative;
        }

        .dashboard-section h4::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -2px;
          width: 50px;
          height: 2px;
          background-color: #5f85db;
        }

        .grades-chart-container,
        .needs-chart-container {
          height: 250px;
          position: relative;
          margin-top: 10px;
        }

        /* Placeholder Messages */
        .placeholder-message {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          border-radius: 8px;
          background-color: #f8f9fa;
          transition: all 0.3s ease;
        }

        .placeholder-mini-message {
          height: 250px;
          padding: 15px;
        }

        .full-placeholder {
          padding: 60px 20px;
          margin: 20px;
        }

        .icon {
          font-size: 42px;
          margin-bottom: 15px;
          opacity: 0.8;
        }

        .placeholder-title {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: #495057;
        }

        .placeholder-desc {
          font-size: 14px;
          color: #6c757d;
          margin: 0;
          max-width: 250px;
        }

        /* Progress Details Section */
        .progress-details-section {
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.5s ease-in-out, opacity 0.5s ease;
          opacity: 0;
          background-color: #f8f9fa;
          margin: 0 24px 24px 24px;
          border-radius: 12px;
        }

        .progress-details-section.expanded {
          max-height: 2000px;
          opacity: 1;
        }

        .details-content {
          padding: 24px;
        }

        .module-progress-list {
          margin-bottom: 24px;
        }

        .module-progress-item {
          background-color: #fff;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          border: 1px solid #e9ecef;
        }

        .module-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          align-items: center;
        }

        .module-info .module-name {
          font-weight: 600;
          font-size: 16px;
          margin-bottom: 0;
        }

        .module-description {
          color: #6c757d;
          font-size: 14px;
          max-width: 60%;
        }

        .module-progress-bar-container {
          height: 24px;
          background-color: #e9ecef;
          border-radius: 12px;
          overflow: hidden;
          position: relative;
        }

        .module-progress-percentage {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 12px;
          font-weight: 600;
          color: #fff;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
          z-index: 2;
        }

        /* Selected Items Container */
        .selected-items-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .selected-goals-section,
        .selected-needs-section,
        .additional-comments-section {
          background-color: #fff;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          border: 1px solid #e9ecef;
        }

        .selected-goals-section h4,
        .selected-needs-section h4,
        .additional-comments-section h4,
        .action-recommendations h4 {
          margin-top: 0;
          margin-bottom: 12px;
          font-size: 16px;
          color: #2c3e50;
          font-weight: 600;
          border-bottom: 2px solid #f1f3f5;
          padding-bottom: 8px;
          position: relative;
        }

        .selected-goals-section h4::after,
        .selected-needs-section h4::after,
        .additional-comments-section h4::after,
        .action-recommendations h4::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -2px;
          width: 40px;
          height: 2px;
          background-color: #5f85db;
        }

        .selected-items-list {
          margin: 0;
          padding-left: 24px;
        }

        .selected-goal-item,
        .selected-need-item {
          margin-bottom: 8px;
          font-size: 14px;
          line-height: 1.5;
        }

        .comments-content {
          padding: 12px;
          background-color: #f8f9fa;
          border-radius: 6px;
          border-left: 3px solid #5f85db;
          font-style: italic;
          line-height: 1.6;
          color: #495057;
          font-size: 14px;
          white-space: pre-wrap;
        }

        /* Action Recommendations */
        .action-recommendations {
          background-color: #fff;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          border: 1px solid #e9ecef;
        }

        .action-recommendations ul {
          margin: 0;
          padding-left: 24px;
        }

        .action-recommendations li {
          margin-bottom: 10px;
          font-size: 14px;
          line-height: 1.5;
          color: #495057;
        }

        .action-recommendations li:last-child {
          margin-bottom: 0;
        }

        /* Additional Comments Dashboard */
        .additional-comments-dashboard {
          grid-column: 1 / -1;
          margin-top: 10px;
        }

        .additional-comments-dashboard .comments-content {
          min-height: 60px;
          max-height: 150px;
          overflow-y: auto;
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .modules-2,
          .modules-3 {
            grid-template-columns: 1fr;
          }

          .dashboard-grid {
            grid-template-columns: 1fr;
          }

          .selected-items-container {
            grid-template-columns: 1fr;
          }
        }

        /* High-contrast focus states for accessibility */
        .details-toggle:focus,
        .module-progress-bar-container:focus {
          outline: 3px solid rgba(95, 133, 219, 0.5);
          outline-offset: 2px;
        }
      `}</style>
    </div>
  );
};

export default StudentProgress;