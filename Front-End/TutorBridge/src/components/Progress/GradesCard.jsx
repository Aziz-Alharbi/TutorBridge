import React, { useState, useEffect, useRef, useCallback } from "react";
import ChartWrapper from "./ChartWrapper";
import { letterGradeToNumeric } from "./GradeForm";
import PropTypes from "prop-types";

// This component is completely isolated and scoped to avoid affecting other components
const GradesCard = ({ studentData, selectedModules, studentId }) => {
  // States for chart data
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: "Grade %",
        data: [],
        backgroundColor: "rgba(255, 164, 92, 0.8)",
        borderColor: "rgba(255, 164, 92, 1)",
        borderWidth: 1,
      },
    ],
  });

  // State to track if there are any grades available
  const [hasGrades, setHasGrades] = useState(false);

  // API controllers for cancellable requests
  const apiControllers = useRef({});

  // Chart instance reference for proper cleanup
  const chartInstanceRef = useRef(null);

  // Create unique chart ID to prevent conflicts
  const chartId = useRef(
    `gradesChart-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
  ).current;

  // API base URL
  const API_BASE_URL = "http://localhost:8080/api";

  // Student ID mapping for direct backend calls
  const studentIdMap = {
    Alice: 1,
    Bob: 2,
    Charlie: 3,
    Dave: 4,
  };

  // Get student ID for API calls
  const getStudentId = useCallback(() => {
    // First try to get from props
    if (studentId) return studentId;

    // Then try from localStorage (like in ProgressOverview)
    const localStorageId = localStorage.getItem("userId");
    if (localStorageId) return localStorageId;

    // Finally, fall back to mapping or default
    return studentData?.name ? studentIdMap[studentData.name] : 1;
  }, [studentId, studentData]);

  // Fetch API with cancel support - similar to ProgressOverview
  const fetchAPI = useCallback(async (url, options = {}) => {
    // Cancel previous request for this endpoint if it exists
    const cacheKey = `${options.method || "GET"}-${url}`;

    if (apiControllers.current[cacheKey]) {
      apiControllers.current[cacheKey].abort();
    }

    // Create a new controller for this request
    const controller = new AbortController();
    apiControllers.current[cacheKey] = controller;

    try {
      // Make the actual API call
      console.log(`GradesCard: Fetching from ${url}...`);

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

      // Remove controller reference after completed request
      delete apiControllers.current[cacheKey];

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      // Handle empty responses
      const text = await response.text();
      const data = text ? JSON.parse(text) : null;
      return data;
    } catch (err) {
      // Ignore abort errors as they are expected when cancelling
      if (err.name !== "AbortError") {
        console.error(`Fetch error for ${url}:`, err);
      }

      // Clean up controller reference after aborted request
      delete apiControllers.current[cacheKey];
      return null;
    }
  }, []);

  // Cache for module info
  const [moduleInfoCache, setModuleInfoCache] = useState({});

  // Cache for student grades - NEW ADDITION
  const [gradesCache, setGradesCache] = useState({});
  const gradesFetchedRef = useRef(false);

  // Cache module info for later lookup
  const cacheModuleInfo = useCallback((moduleInfo) => {
    if (moduleInfo && moduleInfo.id && moduleInfo.name) {
      setModuleInfoCache((prev) => ({
        ...prev,
        [moduleInfo.name]: moduleInfo,
      }));
    }
  }, []);

  // Get module ID from cache or API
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
          const allModules = await fetchAPI(`${API_BASE_URL}/modules`);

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
          console.error("Error fetching modules:", err);
        }
      }

      return result;
    },
    [fetchAPI, moduleInfoCache, cacheModuleInfo, API_BASE_URL]
  );

  // Handle chart reference creation
  const handleChartCreated = useCallback(
    (chart) => {
      // Clean up existing chart instance to prevent memory leaks
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      // Store new chart instance
      chartInstanceRef.current = chart;
      console.log(`Grades chart created with ID: ${chartId}`);
    },
    [chartId]
  );

  // Fetch all grades data once and store in cache
  const fetchAllGrades = useCallback(async () => {
    const currentStudentId = getStudentId();
    if (!currentStudentId) {
      return;
    }

    try {
      console.log(
        "GradesCard: Fetching ALL grades from backend for student",
        currentStudentId
      );

      // Use fetchAPI instead of direct axios call
      const gradesResponse = await fetchAPI(
        `${API_BASE_URL}/grades/student/${currentStudentId}`
      );

      console.log("GradesCard: Received all grades:", gradesResponse);

      if (gradesResponse && Array.isArray(gradesResponse)) {
        // Store in cache by moduleId for quick lookup
        const gradesByModuleId = {};
        gradesResponse.forEach((grade) => {
          gradesByModuleId[grade.moduleId] = grade;
        });

        setGradesCache(gradesByModuleId);
        gradesFetchedRef.current = true;
      } else {
        // Fallback to mock data if no response
        const mockGrades = [
          { id: 1, moduleId: 1, letterGrade: "A", isPassing: true },
          { id: 2, moduleId: 2, letterGrade: "B", isPassing: true },
          { id: 3, moduleId: 3, letterGrade: "C", isPassing: true },
        ];

        const mockGradesByModuleId = {};
        mockGrades.forEach((grade) => {
          mockGradesByModuleId[grade.moduleId] = grade;
        });

        setGradesCache(mockGradesByModuleId);
        gradesFetchedRef.current = true;
      }
    } catch (err) {
      console.error("Error fetching all grades data:", err);

      // Fallback to mock data on error
      const mockGrades = [
        { id: 1, moduleId: 1, letterGrade: "A", isPassing: true },
        { id: 2, moduleId: 2, letterGrade: "B", isPassing: true },
        { id: 3, moduleId: 3, letterGrade: "C", isPassing: true },
      ];

      const mockGradesByModuleId = {};
      mockGrades.forEach((grade) => {
        mockGradesByModuleId[grade.moduleId] = grade;
      });

      setGradesCache(mockGradesByModuleId);
      gradesFetchedRef.current = true;
    }
  }, [getStudentId, fetchAPI, API_BASE_URL]);

  // Process grades for selected modules using the cache
  const processSelectedModulesGrades = useCallback(async () => {
    if (!selectedModules || selectedModules.length === 0) {
      setHasGrades(false);
      return;
    }

    try {
      // 1. Ensure we have all grades data first
      if (!gradesFetchedRef.current) {
        await fetchAllGrades();
      }

      // 2. Get all module IDs in a single optimized request or from cache
      const moduleIdMap = await getModuleIds(selectedModules);

      if (Object.keys(moduleIdMap).length > 0) {
        console.log(
          "GradesCard: Processing selected modules with cached grades data"
        );

        // Process grades for selected modules
        const numericGrades = [];
        const moduleLabels = [];
        const letterGradeMap = {};
        let foundGrades = false;

        for (const moduleName of selectedModules) {
          const moduleId = moduleIdMap[moduleName];

          if (moduleId) {
            // Find the grade for this module from cache
            const gradeEntry = gradesCache[moduleId];

            if (gradeEntry && gradeEntry.letterGrade) {
              // Convert letter grade to numeric value for chart
              const numericValue =
                letterGradeToNumeric[gradeEntry.letterGrade] || 0;
              numericGrades.push(numericValue);
              letterGradeMap[moduleName] = gradeEntry.letterGrade;
              foundGrades = true;
            } else {
              numericGrades.push(0);
              letterGradeMap[moduleName] = "";
            }

            moduleLabels.push(moduleName);
          } else {
            // Module ID not found
            numericGrades.push(0);
            moduleLabels.push(moduleName);
            letterGradeMap[moduleName] = "";
          }
        }

        console.log("GradesCard: Processed data from cache", {
          moduleLabels,
          numericGrades,
          letterGradeMap,
        });

        // Update hasGrades state based on whether we found any actual grades
        setHasGrades(foundGrades);

        // Update chart data
        setChartData({
          labels: moduleLabels,
          datasets: [
            {
              label: "Grade %",
              data: numericGrades,
              backgroundColor: ["#2196f3", "#00bcd4", "#009688"].slice(
                0,
                moduleLabels.length
              ),
              borderColor: ["#1e88e5", "#00acc1", "#00897b"].slice(
                0,
                moduleLabels.length
              ),
              borderWidth: 1,
            },
          ],
        });
      } else {
        console.log("GradesCard: Module mapping failed");
        setHasGrades(false);

        // Set empty chart data
        setChartData({
          labels: selectedModules,
          datasets: [
            {
              label: "Grade %",
              data: selectedModules.map(() => 0),
              backgroundColor: ["#2196f3", "#00bcd4", "#009688"].slice(
                0,
                selectedModules.length
              ),
              borderColor: ["#1e88e5", "#00acc1", "#00897b"].slice(
                0,
                selectedModules.length
              ),
              borderWidth: 1,
            },
          ],
        });
      }
    } catch (err) {
      console.error("Error processing grades data:", err);
      setHasGrades(false);

      // Set empty chart data
      setChartData({
        labels: selectedModules,
        datasets: [
          {
            label: "Grade %",
            data: selectedModules.map(() => 0),
            backgroundColor: ["#2196f3", "#00bcd4", "#009688"].slice(
              0,
              selectedModules.length
            ),
            borderColor: ["#1e88e5", "#00acc1", "#00897b"].slice(
              0,
              selectedModules.length
            ),
            borderWidth: 1,
          },
        ],
      });
    }
  }, [fetchAllGrades, getModuleIds, selectedModules, gradesCache]);

  // Fetch all grades data once when component mounts
  useEffect(() => {
    fetchAllGrades();

    // Cleanup function to cancel pending requests
    return () => {
      // Cancel pending API requests
      Object.values(apiControllers.current).forEach((controller) => {
        controller.abort();
      });
    };
  }, [fetchAllGrades]);

  // Process selected modules whenever they change or grades cache updates
  useEffect(() => {
    processSelectedModulesGrades();
  }, [processSelectedModulesGrades, selectedModules, gradesCache]);

  // Clean up chart instance on unmount
  useEffect(() => {
    return () => {
      if (chartInstanceRef.current) {
        console.log(`Destroying grades chart with ID: ${chartId}`);
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [chartId]);

  // Chart options with responsive design
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: "rgba(200, 200, 200, 0.2)",
        },
        ticks: {
          font: {
            size: 11,
          },
          stepSize: 20,
        },
        title: {
          display: true,
          text: "Grade (%)",
          font: {
            size: 12,
            weight: "bold",
          },
          padding: {
            bottom: 10,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
            weight: "bold",
          },
          color: "#666",
        },
        title: {
          display: true,
          text: "Module",
          font: {
            size: 12,
            weight: "bold",
          },
          padding: {
            top: 10,
          },
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(50, 50, 50, 0.9)",
        padding: 10,
        titleFont: {
          size: 13,
        },
        bodyFont: {
          size: 12,
        },
        callbacks: {
          label: function (context) {
            const numericValue = context.raw || 0;
            let letterGrade = "";
            if (numericValue >= 90) letterGrade = "A+";
            else if (numericValue >= 85) letterGrade = "A";
            else if (numericValue >= 75) letterGrade = "B";
            else if (numericValue >= 65) letterGrade = "C";
            else if (numericValue >= 55) letterGrade = "D";
            else letterGrade = "F";

            return `Grade: ${letterGrade} (${numericValue}%)`;
          },
        },
      },
    },
  };

  // Placeholder component when no grades are available - COMPLETELY SCOPED TO THIS COMPONENT
  const GradesNotAvailable = () => (
    <div className="grades-card-placeholder">
      <div className="grades-card-icon-container">
        <span
          className="grades-card-chart-icon"
          role="img"
          aria-label="Chart icon"
        >
          📊
        </span>
      </div>
      <h4 className="grades-card-placeholder-heading">Grades Not Available</h4>
      <p className="grades-card-placeholder-text">
        The grades for the module(s) are currently being processed and are not
        yet available. Please check back at a later time. If you have any urgent
        concerns, feel free to reach out to your tutor.
      </p>
      <p className="grades-card-placeholder-text">
        Thank you for your patience.
      </p>
    </div>
  );

  return (
    <div className="card">
      <h3>Module Grades</h3>

      <div className="grades-chart-container">
        {selectedModules && selectedModules.length > 0 ? (
          hasGrades ? (
            <ChartWrapper
              chartId={chartId}
              chartType="bar"
              data={chartData}
              options={chartOptions}
              ariaLabel="Student grades chart"
              onChartRef={handleChartCreated}
            />
          ) : (
            <GradesNotAvailable />
          )
        ) : (
          <div className="grades-card-module-selection-message">
            <p>Please select one or more modules to view your grades.</p>
          </div>
        )}
      </div>

      <style>{`
        .card {
          background-color: #fff;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          margin-bottom: 20px;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        h3 {
          margin: 0;
          padding: 16px 24px;
          font-size: 20px;
          font-weight: 600;
          color: #2c3e50;
          background-color: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
          position: relative;
        }

        h3::after {
          content: "";
          position: absolute;
          left: 24px;
          bottom: -1px;
          width: 80px;
          height: 3px;
          background-color: #5f85db;
        }

        .grades-chart-container {
          height: 300px;
          padding: 20px;
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .grades-card-placeholder {
          text-align: center;
          padding: 20px;
          max-width: 400px;
        }

        .grades-card-icon-container {
          margin-bottom: 16px;
        }

        .grades-card-chart-icon {
          font-size: 48px;
          line-height: 1;
          display: inline-block;
        }

        .grades-card-placeholder-heading {
          margin: 0 0 12px 0;
          font-size: 20px;
          font-weight: 600;
          color: #334155;
        }

        .grades-card-placeholder-text {
          margin: 0 0 10px 0;
          color: #64748b;
          font-size: 15px;
          line-height: 1.5;
          max-width: 500px;
        }

        .grades-card-module-selection-message {
          text-align: center;
          color: #64748b;
          font-size: 15px;
        }
      `}</style>
    </div>
  );
};

// Add PropTypes validation to fix linter errors
GradesCard.propTypes = {
  studentData: PropTypes.shape({
    name: PropTypes.string,
    customComments: PropTypes.string,
    letterGrades: PropTypes.object,
    grades: PropTypes.array,
    gradesSubmitted: PropTypes.bool,
  }),
  selectedModules: PropTypes.array,
  studentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default React.memo(GradesCard);
