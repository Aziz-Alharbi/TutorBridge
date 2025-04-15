import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import ChartWrapper from "./ChartWrapper";
import { letterGradeToNumeric } from "./GradeForm";
import axios from "axios";

const ProgressOverview = ({
  studentData,
  selectedModules = [],
  selectedGoals = [],
  selectedNeeds = [],
  needsChartLabels = [],
  needsChartData = [],
  chartKey = "default", // Stable chart key from parent
}) => {
  // Component state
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
  const [rawGradesData, setRawGradesData] = useState(null);

  // Track chart instances for proper cleanup
  const chartInstances = useRef({});

  // Store API controllers for cancellation
  const apiControllers = useRef({});

  // Mounted ref to prevent updates after unmount
  const isMounted = useRef(true);

  // Track last selected modules to prevent duplicate fetches
  const lastSelectedModules = useRef([]);

  // Track processed chart data for memoization
  const processedChartData = useRef(null);

  // API base URL - update this if your backend is hosted elsewhere
  const API_BASE_URL = "http://localhost:8080/api";

  // Generate stable unique IDs for charts to prevent conflicts
  const chartIds = useMemo(
    () => ({
      gradesChart: `gradesChart-${chartKey || "default"}`,
      needsChart: `needsChart-${chartKey || "default"}`,
    }),
    [chartKey]
  );

  // Student ID mapping - memoized to prevent recalculations
  const studentIdMap = useMemo(
    () => ({
      Alice: 1,
      Bob: 2,
      Charlie: 3,
      Dave: 4,
    }),
    []
  );

  // Get student ID once - memoized to prevent recalculations
  const studentId = localStorage.getItem("userId");

  // Set mounted flag on initial render and clean up on unmount
  useEffect(() => {
    console.log("ProgressOverview mounted");
    isMounted.current = true;

    return () => {
      console.log("ProgressOverview unmounting - cleaning up");
      isMounted.current = false;

      // Clean up chart instances on unmount
      Object.entries(chartInstances.current).forEach(([id, chart]) => {
        if (chart && typeof chart.destroy === "function") {
          try {
            console.log(`Destroying chart instance: ${id}`);
            chart.destroy();
          } catch (err) {
            console.error(`Error destroying chart ${id}:`, err);
          }
        }
      });

      // Clear all chart instances
      chartInstances.current = {};

      // Cancel any pending API requests
      Object.values(apiControllers.current).forEach((controller) => {
        if (controller && typeof controller.abort === "function") {
          controller.abort();
        }
      });
    };
  }, []);

  // Optimized API fetch with cancellation support
  const fetchAPI = useCallback(
    async (url, options = {}) => {
      if (!isMounted.current) return null;

      // Create a cache key based on URL and method
      const cacheKey = `${options.method || "GET"}-${url}`;

      // Cancel previous request for this endpoint if it exists
      if (
        apiControllers.current[cacheKey] &&
        typeof apiControllers.current[cacheKey].abort === "function"
      ) {
        apiControllers.current[cacheKey].abort();
      }

      // Create a new controller for this request
      const controller = new AbortController();
      apiControllers.current[cacheKey] = controller;

      try {
        // Make the actual API call to your backend
        console.log(`Fetching from ${url}...`);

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

          // Fall back to mock data if API call fails - useful for development
          if (url.includes(`${API_BASE_URL}/modules`)) {
            console.log("Falling back to mock module data");
            return [
              {
                id: 1,
                name: "Advanced Clinical Practice",
                description: "Clinical practice in advanced settings",
              },
              {
                id: 2,
                name: "Research Methods",
                description: "Methods for conducting clinical research",
              },
              {
                id: 3,
                name: "Healthcare Management",
                description: "Management principles in healthcare settings",
              },
              {
                id: 4,
                name: "Criminology",
                description: "Study of crime and criminal behavior",
              },
            ];
          }

          if (url.includes(`${API_BASE_URL}/student-modules/student/`)) {
            console.log("Falling back to mock student-module data");
            return selectedModules.map((name, index) => ({
              id: index + 1,
              studentId: studentId,
              module: {
                id: index + 1,
                name: name,
                description: `Description for ${name}`,
              },
              progress: 65 - index * 10,
            }));
          }

          if (
            url.includes(`${API_BASE_URL}/students/${studentId}/goals-needs`)
          ) {
            console.log("Falling back to mock goals-needs data");
            const mockGoals = [
              "Improve clinical skills",
              "Learn research methodology",
            ];
            const mockNeeds = [
              "Practice with patient scenarios",
              "Additional resources",
            ];

            return {
              goals: selectedGoals.length > 0 ? selectedGoals : mockGoals,
              needs: selectedNeeds.length > 0 ? selectedNeeds : mockNeeds,
              customComment: studentData?.customComments || "",
            };
          }

          if (
            url.includes(`${API_BASE_URL}/module-goals-needs/by-module-name/`)
          ) {
            console.log(
              "Falling back to mock module-specific goals-needs data"
            );
            // Extract module name from URL
            const moduleName = url.split("/").pop();

            return {
              goals: [
                {
                  id: 1,
                  type: "goal",
                  description: `Master ${moduleName} concepts`,
                },
                { id: 2, type: "goal", description: "Complete all exercises" },
              ],
              needs: [
                {
                  id: 3,
                  type: "need",
                  description: "Additional practice materials",
                },
                {
                  id: 4,
                  type: "need",
                  description: "More feedback on assignments",
                },
              ],
            };
          }

          throw err;
        }

        // Clean up controller reference after aborted request
        delete apiControllers.current[cacheKey];
        return null;
      }
    },
    [
      API_BASE_URL,
      selectedModules,
      selectedGoals,
      selectedNeeds,
      studentData,
      studentId,
    ]
  );

  // Helper function to get display text (remove module prefix and ID)
  const getDisplayText = useCallback((value) => {
    if (!value) return "";
    if (typeof value !== "string") return String(value);
    const parts = value.split(":");
    return parts.length > 2 ? parts[2] : value;
  }, []);

  // Handle chart instance references - improved to prevent memory leaks
  const handleChartRef = useCallback((chartId, chart) => {
    if (!chart) return;

    // If we already have this exact chart instance, do nothing
    if (chartInstances.current[chartId] === chart) return;

    // Clean up previous instance if it exists
    if (
      chartInstances.current[chartId] &&
      typeof chartInstances.current[chartId].destroy === "function"
    ) {
      try {
        console.log(`Destroying previous chart instance: ${chartId}`);
        chartInstances.current[chartId].destroy();
      } catch (err) {
        console.error(`Error destroying previous chart ${chartId}:`, err);
      }
    }

    // Store the new chart instance
    console.log(`Storing new chart instance: ${chartId}`);
    chartInstances.current[chartId] = chart;
  }, []);

  // Update studentGoalsNeeds when selected goals/needs change (only once when they change)
  useEffect(() => {
    if (!isMounted.current) return;

    const goalsEmpty = !selectedGoals || selectedGoals.length === 0;
    const needsEmpty = !selectedNeeds || selectedNeeds.length === 0;

    // Only update if we have some data and it's different from current state
    if (
      (!goalsEmpty || !needsEmpty) &&
      (!studentGoalsNeeds ||
        JSON.stringify(studentGoalsNeeds.goals) !==
          JSON.stringify(selectedGoals) ||
        JSON.stringify(studentGoalsNeeds.needs) !==
          JSON.stringify(selectedNeeds))
    ) {
      // Set the state once with the complete new object
      setStudentGoalsNeeds({
        goals: [...(selectedGoals || [])],
        needs: [...(selectedNeeds || [])],
        customComment: studentData?.customComments || "",
      });
    }
  }, [selectedGoals, selectedNeeds, studentData?.customComments]);

  // Fetch module details - with important safeguards against infinite loops
  useEffect(() => {
    // Skip fetch if we don't have necessary data or component is unmounted
    if (!selectedModules?.length || !isMounted.current) {
      if (isMounted.current) {
        setModuleDetails([]);
      }
      return;
    }

    // Skip fetch if modules haven't changed and we already have details
    if (
      JSON.stringify(selectedModules) ===
        JSON.stringify(lastSelectedModules.current) &&
      moduleDetails.length > 0
    ) {
      return;
    }

    // Skip if we're already loading
    if (isLoading) return;

    // Store current modules for future comparison
    lastSelectedModules.current = [...selectedModules];

    const fetchModuleDetails = async () => {
      // Set loading state only if we're still mounted
      if (isMounted.current) {
        setIsLoading(true);
        setError(null);
      }

      try {
        // Use the correct API endpoint from your backend
        const data = await fetchAPI(
          `${API_BASE_URL}/student-modules/student/${studentId || 1}`
        );

        if (!isMounted.current) return;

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
        if (isMounted.current) {
          setError("Error loading module details. Using fallback data.");

          // Fallback to static data
          const fallbackDetails = selectedModules.map((name, index) => ({
            name,
            progress: 65 - index * 10, // Example progress values
            description: `Description for ${name}`,
          }));

          setModuleDetails(fallbackDetails);
        }
      } finally {
        // Reset loading state only if we're still mounted
        if (isMounted.current) {
          setIsLoading(false);
        }
      }
    };

    fetchModuleDetails();
  }, [
    fetchAPI,
    studentId,
    selectedModules,
    API_BASE_URL,
    isLoading,
    moduleDetails.length,
  ]);

  // Fetch module data from API
  useEffect(() => {
    if (!isMounted.current) return;

    const updateGradesTimer = setTimeout(async () => {
      // Fetch grades data from API
      try {
        // Use the studentId from localStorage or fallback to 19 if not available
        const userId = studentId || "19";
        const response = await axios.get(
          `${API_BASE_URL}/grades/student/${userId}`
        );

        // Store the raw response data for display
        setRawGradesData(response.data);

        if (response.data && Array.isArray(response.data)) {
          const gradesData = response.data;

          // Get module names from the API response - assuming they need to be fetched
          // For now, use a dummy module name for the demo
          const moduleNames = ["Anthropology"]; // We can replace this with actual module names from API

          // Process grades from API response
          // Convert letter grades to numeric values for visualization
          const numericGrades = gradesData.map((grade) => {
            const letterGrade = grade.letterGrade;
            // Convert letter grade to numeric value (0-100)
            if (letterGrade === "A*") return 95;
            if (letterGrade === "A+") return 90;
            if (letterGrade === "A") return 85;
            if (letterGrade === "B") return 75;
            if (letterGrade === "C") return 65;
            if (letterGrade === "D") return 55;
            if (letterGrade === "F") return 45;
            return 0;
          });

          setGradesAvailable(numericGrades.length > 0);

          // Single color for bars - matching the screenshot
          const barColor = "rgba(255, 164, 92, 0.8)";
          const borderColor = "rgba(255, 164, 92, 1)";

          // Update grades chart data
          setGradesData({
            labels: moduleNames,
            datasets: [
              {
                data: numericGrades.slice(0, moduleNames.length),
                backgroundColor: barColor,
                borderColor: borderColor,
                borderWidth: 1,
                borderRadius: 2,
              },
            ],
          });
        } else {
          // Fallback to existing code if API fails
          fallbackGradesProcessing();
        }
      } catch (error) {
        console.error("Error fetching grades:", error);
        // Fallback to existing code if API fails
        fallbackGradesProcessing();
      }
    }, 10);

    // Fallback function that uses the existing grades processing logic
    const fallbackGradesProcessing = () => {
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
        // Ensure we have enough grades for all modules
        while (numericGrades.length < moduleLabels.length) {
          numericGrades.push(0);
        }
        hasGrades = numericGrades.some((grade) => grade > 0);
      }
      // Otherwise, use fallback grades data
      else {
        numericGrades = moduleLabels.map(
          (_, i) => [85, 78, 92][i % 3] // Example grade values
        );
        hasGrades = true;
      }

      // Set grades available status
      setGradesAvailable(hasGrades || Boolean(studentData?.gradesSubmitted));

      // Create custom colors for the bars
      const backgroundColors = [
        "rgba(54, 162, 235, 0.8)", // Blue
        "rgba(75, 192, 192, 0.8)", // Teal
        "rgba(153, 102, 255, 0.8)", // Purple
      ];

      // Create stable array references by creating entirely new arrays
      const newLabels = [...moduleLabels];
      const newBackgroundColors = backgroundColors.slice(
        0,
        moduleLabels.length
      );
      const newBorderColors = newBackgroundColors.map((color) =>
        color.replace("0.8", "1")
      );
      const newData = [...numericGrades];

      // Update grades chart data with completely new object to avoid reference issues
      setGradesData({
        labels: newLabels,
        datasets: [
          {
            data: newData,
            backgroundColor: newBackgroundColors,
            borderColor: newBorderColors,
            borderWidth: 1,
            borderRadius: 4,
          },
        ],
      });
    };

    // Clean up timeout on unmount or when deps change
    return () => clearTimeout(updateGradesTimer);
  }, []);

  // Grades chart configurations - updated to match the screenshot
  const gradeOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 250,
      },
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
              // Find corresponding letter grade for the numeric value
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
    }),
    []
  );

  // Needs chart configurations - memoized to prevent recreation
  const needsOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 250, // Slower animation for smoother transitions
      },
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

  // Color palette - memoized to avoid recreation
  const colorPalette = useMemo(
    () => [
      "#ff6384",
      "#36a2eb",
      "#cc65fe",
      "#ffcd56",
      "#4bc0c0",
      "#9966ff",
      "#ff9f40",
      "#4dc9f6",
    ],
    []
  );

  // Process custom comments - memoized to prevent recreation
  const { customComments, hasAdditionalComments } = useMemo(() => {
    const comments = studentData?.customComments || "";
    return {
      customComments: comments,
      hasAdditionalComments: Boolean(comments && comments.trim() !== ""),
    };
  }, [studentData?.customComments]);

  // Calculate needs chart data - completely rewritten to fix flickering and performance
  const needsChartConfig = useMemo(() => {
    // Build a cache key from the inputs to detect changes
    const cacheKey = JSON.stringify({
      labels: needsChartLabels,
      data: needsChartData,
      goals: selectedGoals,
      needs: selectedNeeds,
      goalsNeeds: studentGoalsNeeds
        ? {
            goals: studentGoalsNeeds.goals,
            needs: studentGoalsNeeds.needs,
          }
        : null,
    });

    // If we have processed this exact data before, return the cached result
    if (
      processedChartData.current &&
      processedChartData.current.key === cacheKey
    ) {
      return processedChartData.current.config;
    }

    // Determine which data source to use, with explicit priority order
    let useLabels = [];
    let useData = [];

    // 1. First priority: use props from parent if they're not default data
    if (
      needsChartLabels &&
      needsChartLabels.length > 0 &&
      needsChartData &&
      needsChartData.length > 0 &&
      !(needsChartLabels.length === 4 && needsChartLabels[0] === "Algorithms")
    ) {
      useLabels = [...needsChartLabels];
      useData =
        needsChartData.length === needsChartLabels.length
          ? [...needsChartData]
          : Array(needsChartLabels.length).fill(100 / needsChartLabels.length);
    }
    // 2. Second priority: use selected goals/needs if available
    else if (
      (selectedGoals && selectedGoals.length > 0) ||
      (selectedNeeds && selectedNeeds.length > 0)
    ) {
      const displayGoals = selectedGoals
        ? selectedGoals.map((goal) => getDisplayText(goal))
        : [];
      const displayNeeds = selectedNeeds
        ? selectedNeeds.map((need) => getDisplayText(need))
        : [];

      useLabels = [...displayGoals, ...displayNeeds];
      useData = Array(useLabels.length).fill(100 / useLabels.length);
    }
    // 3. Third priority: use studentGoalsNeeds if available
    else if (studentGoalsNeeds) {
      const apiGoals = [];
      const apiNeeds = [];

      // Process goals from studentGoalsNeeds
      if (Array.isArray(studentGoalsNeeds.goals)) {
        studentGoalsNeeds.goals.forEach((goal) => {
          if (typeof goal === "string") {
            apiGoals.push(getDisplayText(goal));
          } else if (goal && goal.description) {
            apiGoals.push(goal.description);
          }
        });
      }

      // Process needs from studentGoalsNeeds
      if (Array.isArray(studentGoalsNeeds.needs)) {
        studentGoalsNeeds.needs.forEach((need) => {
          if (typeof need === "string") {
            apiNeeds.push(getDisplayText(need));
          } else if (need && need.description) {
            apiNeeds.push(need.description);
          }
        });
      }

      useLabels = [...apiGoals, ...apiNeeds];
      useData = Array(useLabels.length).fill(100 / useLabels.length);
    }
    // 4. Last resort: use default data
    else {
      useLabels = ["Algorithms", "Usability", "Development", "Other"];
      useData = [25, 25, 25, 25];
    }

    // Create a new chart config object with completely new arrays
    const newConfig = {
      labels: [...useLabels],
      datasets: [
        {
          data: [...useData],
          backgroundColor: useLabels.map(
            (_, index) => colorPalette[index % colorPalette.length]
          ),
        },
      ],
    };

    // Cache the result for future comparison
    processedChartData.current = {
      key: cacheKey,
      config: newConfig,
    };

    return newConfig;
  }, [
    needsChartLabels,
    needsChartData,
    selectedGoals,
    selectedNeeds,
    studentGoalsNeeds,
    colorPalette,
    getDisplayText,
  ]);

  // Check if we have any goals or needs - completely rewritten for clarity and performance
  const hasGoalsOrNeeds = useMemo(() => {
    // Fast path: No labels means no data
    if (
      !needsChartConfig ||
      !needsChartConfig.labels ||
      needsChartConfig.labels.length === 0
    ) {
      return false;
    }

    // Check if we're using default data
    if (
      needsChartConfig.labels.length === 4 &&
      needsChartConfig.labels[0] === "Algorithms" &&
      needsChartConfig.labels[1] === "Usability"
    ) {
      return false;
    }

    // If we made it here, we have real data
    return true;
  }, [needsChartConfig]);

  return (
    <div className="card progress-card">
      <div className="progress-header">
        <h3>Progress Overview</h3>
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
          <p>Loading progress data...</p>
        </div>
      ) : error ? (
        <div className="error-message">
          <div className="error-icon">⚠️</div>
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* Raw Grades Data Card */}
          {rawGradesData && (
            <div className="card grades-raw-data-card">
              <h4>Grades Data from API</h4>
              <div className="grades-data-container">
                <table className="grades-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Module ID</th>
                      <th>Grade</th>
                      <th>Passing</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rawGradesData.map((grade) => (
                      <tr key={grade.id}>
                        <td>{grade.id}</td>
                        <td>{grade.moduleId}</td>
                        <td
                          className={`grade-${grade.letterGrade
                            ?.replace("*", "-star")
                            .replace("+", "-plus")}`}
                        >
                          {grade.letterGrade}
                        </td>
                        <td>
                          <span
                            className={`status-badge ${
                              grade.isPassing ? "passing" : "failing"
                            }`}
                          >
                            {grade.isPassing ? "PASS" : "FAIL"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedModules && selectedModules.length > 0 ? (
            <>
              {/* Module Progress Display */}
              <div
                className={`modules-grid modules-${Math.min(
                  selectedModules.length,
                  3
                )}`}
              >
                {selectedModules.map((moduleName, index) => {
                  // Find this module in our details array
                  const moduleData = moduleDetails.find(
                    (m) => m.name === moduleName
                  ) || {
                    progress: 0,
                    description: `Description for ${moduleName}`,
                  };

                  return (
                    <div
                      key={`module-card-${index}`}
                      className={`module-card ${
                        index === 1 ? "highlight" : ""
                      }`}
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
                  {gradesAvailable ? (
                    <div className="grades-chart-container">
                      <ChartWrapper
                        chartId={chartIds.gradesChart}
                        chartType="bar"
                        data={gradesData}
                        options={gradeOptions}
                        ariaLabel="Student grades chart"
                        onChartRef={(chart) =>
                          handleChartRef("gradesChart", chart)
                        }
                      />
                    </div>
                  ) : (
                    <div className="grades-placeholder">
                      <div className="placeholder-icon">📊</div>
                      <h5>Grades not available yet</h5>
                      <div className="placeholder-divider"></div>
                      <p>Your tutor has not uploaded your grades.</p>
                    </div>
                  )}
                </div>

                {/* Goals and Needs Section */}
                <div className="dashboard-section needs-section">
                  <h4>Goals & Needs</h4>
                  {hasGoalsOrNeeds ? (
                    <div className="needs-chart-container">
                      <ChartWrapper
                        chartId={chartIds.needsChart}
                        chartType="pie"
                        data={needsChartConfig}
                        options={needsOptions}
                        ariaLabel="Student goals and needs chart"
                        onChartRef={(chart) =>
                          handleChartRef("needsChart", chart)
                        }
                      />
                    </div>
                  ) : (
                    <div className="goals-placeholder">
                      <div className="placeholder-icon">🎯</div>
                      <h5>No goals or needs selected</h5>
                      <div className="placeholder-divider"></div>
                      <p>
                        Please set them in the Goals and Needs section below.
                      </p>
                    </div>
                  )}
                </div>

                {/* Additional Comments Section - Only shown once */}
                {hasAdditionalComments && (
                  <div className="dashboard-section additional-comments-dashboard">
                    <h4>Your Additional Comments</h4>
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
                  <h4>Module Progress Details</h4>
                  <div className="module-progress-list">
                    {moduleDetails.map((module, index) => (
                      <div
                        key={`module-details-${index}`}
                        className="module-progress-item"
                      >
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

                  <div className="selected-items-container">
                    {hasGoalsOrNeeds && (
                      <div className="selected-goals-section">
                        <h4>Selected Goals & Needs</h4>
                        <ul className="selected-items-list">
                          {needsChartConfig.labels.map((label, index) => (
                            <li
                              key={`goal-need-${index}`}
                              className="selected-goal-item"
                            >
                              {label}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasAdditionalComments && (
                      <div className="additional-comments-section">
                        <h4>Your Additional Comments</h4>
                        <div className="comments-content">{customComments}</div>
                      </div>
                    )}
                  </div>

                  <div className="progress-tips">
                    <h4>Tips to improve your progress</h4>
                    <ul>
                      {moduleDetails.length > 0 && (
                        <li>
                          Complete the upcoming assignment for{" "}
                          {
                            moduleDetails.reduce((a, b) =>
                              a.progress < b.progress ? a : b
                            ).name
                          }
                        </li>
                      )}
                      <li>Review feedback from previous assignments</li>
                      <li>
                        Schedule a consultation with your tutor for areas where
                        you need support
                      </li>
                      <li>
                        Set specific weekly goals for each selected module
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="placeholder-message full-placeholder">
              <div className="icon calendar-icon">📊</div>
              <h4>
                The Progress Overview will update when you select your modules
              </h4>
              <p>
                Select one or more modules in the Module Selection section below
                to see your comprehensive progress dashboard.
              </p>
            </div>
          )}
        </>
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

        /* Raw Grades Data Card */
        .grades-raw-data-card {
          margin: 20px;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
          background-color: #f9f9f9;
          border-left: 4px solid #5f85db;
        }

        .grades-raw-data-card h4 {
          margin-top: 0;
          margin-bottom: 12px;
          color: #2c3e50;
          font-size: 18px;
          font-weight: 600;
        }

        .grades-data-container {
          overflow-x: auto;
        }

        .grades-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .grades-table th {
          background-color: #f1f5f9;
          padding: 10px;
          text-align: left;
          font-weight: 600;
          color: #475569;
          border-bottom: 2px solid #e2e8f0;
        }

        .grades-table td {
          padding: 10px;
          border-bottom: 1px solid #e2e8f0;
        }

        .grade-A-star {
          color: #10b981;
          font-weight: 700;
        }

        .grade-A-plus {
          color: #10b981;
          font-weight: 700;
        }

        .grade-A {
          color: #10b981;
        }

        .grade-B {
          color: #3b82f6;
        }

        .grade-C {
          color: #6366f1;
        }

        .grade-D {
          color: #f59e0b;
        }

        .grade-F {
          color: #ef4444;
        }

        .status-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .status-badge.passing {
          background-color: #d1fae5;
          color: #047857;
        }

        .status-badge.failing {
          background-color: #fee2e2;
          color: #b91c1c;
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

        @media (max-width: 768px) {
          .modules-2,
          .modules-3 {
            grid-template-columns: 1fr;
          }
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
          height: 100%;
          display: flex;
          flex-direction: column;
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

        /* Chart Containers */
        .grades-chart-container,
        .needs-chart-container {
          height: 250px;
          position: relative;
          margin-top: 10px;
          flex: 1;
        }

        /* Placeholder Styles */
        .grades-placeholder,
        .goals-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          text-align: center;
          height: 100%;
          min-height: 220px;
          background-color: #f8f9fa;
          border-radius: 8px;
        }

        .placeholder-icon {
          font-size: 36px;
          color: #adb5bd;
          margin-bottom: 15px;
        }

        .grades-placeholder h5,
        .goals-placeholder h5 {
          font-size: 16px;
          font-weight: 600;
          color: #495057;
          margin: 0 0 8px;
        }

        .placeholder-divider {
          width: 40px;
          height: 3px;
          background-color: #5f85db;
          margin: 10px 0 15px;
          border-radius: 2px;
        }

        .grades-placeholder p,
        .goals-placeholder p {
          font-size: 14px;
          color: #6c757d;
          margin: 0 0 4px;
          max-width: 260px;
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
        .additional-comments-section {
          background-color: #fff;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          border: 1px solid #e9ecef;
        }

        .selected-goals-section h4,
        .additional-comments-section h4,
        .progress-tips h4 {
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
        .additional-comments-section h4::after,
        .progress-tips h4::after {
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

        .selected-goal-item {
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

        /* Progress Tips */
        .progress-tips {
          background-color: #fff;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          border: 1px solid #e9ecef;
        }

        .progress-tips ul {
          margin: 0;
          padding-left: 24px;
        }

        .progress-tips li {
          margin-bottom: 10px;
          font-size: 14px;
          line-height: 1.5;
          color: #495057;
        }

        .progress-tips li:last-child {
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

        /* Full Placeholder */
        .placeholder-message.full-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          text-align: center;
          background-color: #f8f9fa;
          border-radius: 8px;
          margin: 20px;
        }

        .placeholder-message.full-placeholder .icon {
          font-size: 48px;
          margin-bottom: 20px;
          color: #adb5bd;
        }

        .placeholder-message.full-placeholder h4 {
          margin: 0 0 12px 0;
          font-size: 18px;
          color: #343a40;
          font-weight: 600;
        }

        .placeholder-message.full-placeholder p {
          margin: 0;
          font-size: 14px;
          color: #6c757d;
          max-width: 500px;
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .selected-items-container {
            grid-template-columns: 1fr;
          }

          .module-info {
            flex-direction: column;
            align-items: flex-start;
          }

          .module-description {
            max-width: 100%;
            margin-top: 8px;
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

export default React.memo(ProgressOverview);