import React, {
    useState,
    useEffect,
    useMemo,
    useRef,
    useCallback,
  } from "react";
  import PropTypes from "prop-types";
  import ChartWrapper from "./ChartWrapper";
  
  const GoalsNeeds = ({
    selectedModules,
    studentData,
    onGoalsNeedsChange,
    chartKey,
  }) => {
    // Mounted ref to prevent updates after unmount
    const isMounted = useRef(true);
  
    // Component state
    const [modulesData, setModulesData] = useState({});
    const [selectedGoals, setSelectedGoals] = useState([]);
    const [selectedNeeds, setSelectedNeeds] = useState([]);
    const [customComments, setCustomComments] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
  
    // Track selected goals and needs by moduleId for dropdown persistence
    const [selectedGoalsByModule, setSelectedGoalsByModule] = useState({});
    const [selectedNeedsByModule, setSelectedNeedsByModule] = useState({});
  
    // Previous props tracking to prevent unnecessary renders
    const prevSelectedModulesRef = useRef([]);
    const prevStudentDataRef = useRef(null);
  
    // Track chart instances to ensure proper cleanup
    const chartInstanceRef = useRef(null);
  
    // Track API requests for cancellation
    const apiControllers = useRef({});
  
    // Flag to prevent simultaneous updates
    const isUpdating = useRef(false);
  
    // Generate a unique chart ID using the chartKey prop
    const uniqueChartId = useMemo(
      () =>
        `goalsNeedsChart-${chartKey || "default"}-${Math.random()
          .toString(36)
          .substr(2, 9)}`,
      [chartKey]
    );
  
    // Constants - make sure this matches your backend URL
    const API_BASE_URL = "http://localhost:8080";
  
    // Use a default student ID if one isn't provided
    const studentId = useMemo(() => {
      return studentData?.id || localStorage.getItem("userId") || 1;
    }, [studentData?.id]);
  
    // Set mounted flag and clean up on unmount
    useEffect(() => {
      isMounted.current = true;
  
      return () => {
        isMounted.current = false;
  
        // Clean up the chart when component unmounts
        if (chartInstanceRef.current) {
          try {
            chartInstanceRef.current.destroy();
            chartInstanceRef.current = null;
          } catch (err) {
            console.error("Error destroying chart:", err);
          }
        }
  
        // Cancel any pending API requests
        Object.values(apiControllers.current).forEach((controller) => {
          controller.abort();
        });
      };
    }, []);
  
    // Initialize from studentData if available
    useEffect(() => {
      if (!studentData || !isMounted.current) return;
  
      // Skip if the data is the same reference
      if (prevStudentDataRef.current === studentData) return;
  
      // Store current data for comparison
      prevStudentDataRef.current = studentData;
  
      // Initialize from studentData if we have goal/need selections
      if (studentData.goalSelections && studentData.goalSelections.length > 0) {
        setSelectedGoals(studentData.goalSelections);
      }
  
      if (studentData.needSelections && studentData.needSelections.length > 0) {
        setSelectedNeeds(studentData.needSelections);
      }
  
      if (studentData.customComments && customComments === "") {
        setCustomComments(studentData.customComments);
      }
    }, [studentData, customComments]);
  
    // Optimized fetch function with improved error handling
    const fetchAPI = useCallback(async (url, options = {}) => {
      if (!isMounted.current) return null;
  
      // Create a cache key based on URL and method
      const cacheKey = `${options.method || "GET"}-${url}`;
  
      // Cancel previous request for this endpoint if it exists
      if (apiControllers.current[cacheKey]) {
        apiControllers.current[cacheKey].abort();
      }
  
      // Create a new controller for this request
      const controller = new AbortController();
      apiControllers.current[cacheKey] = controller;
  
      try {
        // Add better logging for debugging
        console.log(
          `API Request: ${options.method || "GET"} ${url}`,
          options.body ? JSON.parse(options.body) : ""
        );
  
        const response = await fetch(url, {
          ...options,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(options.headers || {}),
          },
          signal: controller.signal,
          // Add credentials for cookies if needed
          credentials: "include",
        });
  
        // Remove the controller once the request is complete
        delete apiControllers.current[cacheKey];
  
        // Better error handling with response details
        if (!response.ok) {
          let errorText;
          try {
            // Try to parse as JSON first
            const errorData = await response.json();
            errorText =
              errorData.message || errorData.error || JSON.stringify(errorData);
          } catch {
            // Fallback to text if not JSON
            errorText = await response.text();
          }
  
          throw new Error(
            `API request failed with status ${response.status}: ${errorText}`
          );
        }
  
        // Check for no content
        if (response.status === 204) {
          return null;
        }
  
        // Parse response as JSON
        const data = await response.json();
        console.log(`API Response: ${url}`, data);
        return data;
      } catch (err) {
        // Ignore abort errors as they are expected when cancelling
        if (err.name !== "AbortError") {
          console.error(`Error fetching from ${url}:`, err);
          throw err;
        }
        return null;
      } finally {
        // Clean up controller reference
        delete apiControllers.current[cacheKey];
      }
    }, []);
  
    // NEW FUNCTION: Fetch existing goals and needs for a student
    const fetchStudentGoalsNeeds = useCallback(async () => {
      if (!isMounted.current || !studentId) return;
  
      try {
        setIsLoading(true);
        setError(null);
  
        // Convert to numeric ID
        const numericStudentId = Number(studentId);
        if (isNaN(numericStudentId)) {
          throw new Error("Invalid student ID: must be a number");
        }
  
        console.log(
          `Fetching goals and needs for student ID: ${numericStudentId}`
        );
  
        // Make GET request to goals-needs endpoint
        const goalsNeedsData = await fetchAPI(
          `${API_BASE_URL}/api/students/${numericStudentId}/goals-needs`
        );
  
        if (!isMounted.current) return;
  
        console.log("Received goals and needs data:", goalsNeedsData);
  
        if (Array.isArray(goalsNeedsData)) {
          // Process the received data
          const goals = [];
          const needs = [];
          const goalsByModule = {};
          const needsByModule = {};
  
          // Extract goals and needs from API response
          goalsNeedsData.forEach((item) => {
            // Convert to uppercase for consistent comparison
            const type = (item.type || "").toUpperCase();
            const moduleName = item.moduleName || "Unknown";
            const goalNeedId = item.goalNeedId;
  
            if (type === "GOAL") {
              // Format: moduleName:id:description
              const goalValue = `${moduleName}:${goalNeedId}:${
                item.description || "Goal Description"
              }`;
              goals.push(goalValue);
  
              // Track selected goals by module for dropdown persistence
              if (!goalsByModule[moduleName]) {
                goalsByModule[moduleName] = [];
              }
              goalsByModule[moduleName].push(goalNeedId.toString());
            } else if (type === "NEED") {
              // Format: moduleName:id:description
              const needValue = `${moduleName}:${goalNeedId}:${
                item.description || "Need Description"
              }`;
              needs.push(needValue);
  
              // Track selected needs by module for dropdown persistence
              if (!needsByModule[moduleName]) {
                needsByModule[moduleName] = [];
              }
              needsByModule[moduleName].push(goalNeedId.toString());
            }
          });
  
          // Only update state if we have data and component is still mounted
          if (isMounted.current) {
            if (goals.length > 0) {
              setSelectedGoals(goals);
              setSelectedGoalsByModule(goalsByModule);
            }
  
            if (needs.length > 0) {
              setSelectedNeeds(needs);
              setSelectedNeedsByModule(needsByModule);
              console.log("Selected needs:", selectedNeeds);
            }
  
            // Also fetch comments if they exist
            // try {
            //   const commentsData = await fetchAPI(
            //     `${API_BASE_URL}/api/students/${numericStudentId}/comments`
            //   );
  
            //   if (commentsData && commentsData.comments) {
            //     setCustomComments(commentsData.comments);
            //   }
            // } catch (commentsError) {
            //   console.warn("Could not fetch comments:", commentsError);
            // }
          }
        } else {
          console.warn(
            "Unexpected response format from goals-needs endpoint:",
            goalsNeedsData
          );
        }
      } catch (err) {
        console.error("Error fetching student goals and needs:", err);
        if (isMounted.current) {
          setError(`Error loading saved goals and needs: ${err.message}`);
        }
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
        }
      }
    }, [fetchAPI, studentId]);
  
    // Call fetchStudentGoalsNeeds when the component mounts or studentId changes
    useEffect(() => {
      // Only fetch if we have a valid student ID
      if (studentId) {
        fetchStudentGoalsNeeds();
      }
    }, [fetchStudentGoalsNeeds, studentId]);
  
    // Helper function to safely access description from goal/need objects
    const getDescription = useCallback((item) => {
      // If item is a string, try to extract description or return the string
      if (typeof item === "string") {
        const parts = item.split(":");
        return parts.length > 2 ? parts[2] : item;
      }
  
      // If item is an object, try different possible property names
      if (item && typeof item === "object") {
        return (
          item.description ||
          item.name ||
          item.content ||
          item.text ||
          item.value ||
          JSON.stringify(item)
        );
      }
  
      // Fallback for other cases
      return String(item || "");
    }, []);
  
    // Helper function to get display text (remove module prefix and ID)
    const getDisplayText = useCallback((value) => {
      if (!value) return "";
  
      // Handle string format with colons
      if (typeof value === "string") {
        const parts = value.split(":");
        return parts.length > 2 ? parts[2] : parts.length > 1 ? parts[1] : value;
      }
  
      // Handle object format
      if (typeof value === "object") {
        return value.description || value.name || value.text || String(value);
      }
  
      // Default fallback
      return String(value);
    }, []);
  
    // Improved ID extraction with better error handling
    const getGoalNeedId = useCallback((selection) => {
      if (!selection) return null;
  
      // Handle string format with colons (module:id:description)
      if (typeof selection === "string") {
        const parts = selection.split(":");
        if (parts.length > 1) {
          // Get the second part which should be the ID
          const idPart = parts[1].trim();
  
          // If it's a clean number, return it directly
          if (/^\d+$/.test(idPart)) {
            return Number(idPart);
          }
        }
  
        // Try to find any numeric sequence in the entire string as fallback
        const numericMatch = selection.match(/\d+/);
        if (numericMatch) {
          return Number(numericMatch[0]);
        }
  
        console.warn("Could not extract ID from string:", selection);
        return null;
      }
  
      // Handle object format
      if (typeof selection === "object" && selection !== null) {
        // If we have a direct id property
        if (selection.id !== undefined) {
          if (typeof selection.id === "number") {
            return selection.id;
          } else if (typeof selection.id === "string") {
            // If it's a clean number string, return it directly
            if (/^\d+$/.test(selection.id)) {
              return Number(selection.id);
            }
  
            // Extract only the numeric part of the ID string
            const numericMatch = selection.id.match(/\d+/);
            if (numericMatch) {
              return Number(numericMatch[0]);
            }
  
            console.warn("Invalid ID format in selection.id:", selection.id);
            return null;
          }
        }
  
        // Try other possible id properties
        const possibleIdProps = ["goalNeedId", "_id", "key", "value"];
        for (const prop of possibleIdProps) {
          if (selection[prop] !== undefined) {
            const val = selection[prop];
            if (typeof val === "number") {
              return val;
            } else if (typeof val === "string" && /^\d+$/.test(val)) {
              return Number(val);
            }
          }
        }
  
        console.warn("No valid ID found in selection:", selection);
        return null;
      }
  
      return null;
    }, []);
  
    // Extract module name from a goal/need selection
    const getModuleName = useCallback((selection) => {
      if (typeof selection === "string") {
        const parts = selection.split(":");
        return parts.length > 0 ? parts[0] : "Unknown";
      }
  
      if (selection && typeof selection === "object") {
        return selection.moduleName || "Unknown";
      }
  
      return "Unknown";
    }, []);
  
    // Improved backend saving with better error handling
    const saveGoalsNeedsToBackend = useCallback(
      async (goals, needs, comments) => {
        try {
          const numericStudentId = Number(studentId);
          if (isNaN(numericStudentId)) {
            throw new Error("Invalid student ID: must be a number");
          }
  
          // Add debugging to see what's being passed to backend
          console.log("Saving to backend:", {
            goals: goals,
            needs: needs,
            comments: comments,
          });
  
          let savedCount = 0;
          let errorMessages = [];
  
          // Process and save goals
          for (const goal of goals) {
            if (typeof goal === "object" && goal.id) {
              const payload = {
                goalNeedId: goal.id,
                customComment: comments || "", // Optional comment
              };
              console.log("Saving goal payload:", payload);
              try {
                const response = await fetchAPI(
                  `http://localhost:8080/api/students/${numericStudentId}/goals-needs`,
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                  }
                );
  
                if (response && response.id) {
                  savedCount++;
                  console.log("Successfully saved goal:", response);
                } else {
                  throw new Error("Invalid response from server");
                }
              } catch (err) {
                console.error(`Error saving goal ${goal.id}:`, err);
                errorMessages.push(
                  `Failed to save goal ${goal.id}: ${err.message}`
                );
              }
            } else {
              console.warn("Skipping invalid goal:", goal);
            }
          }
  
          // Process and save needs
          for (const need of needs) {
            if (typeof need === "object" && need.id) {
              const payload = {
                goalNeedId: need.id,
                customComment: "", // Needs don't have comments
              };
              console.log("Saving need payload:", payload);
              try {
                const response = await fetchAPI(
                  `http://localhost:8080/api/students/${numericStudentId}/goals-needs`,
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                  }
                );
  
                if (response && response.id) {
                  savedCount++;
                  console.log("Successfully saved need:", response);
                } else {
                  throw new Error("Invalid response from server");
                }
              } catch (err) {
                console.error(`Error saving need ${need.id}:`, err);
                errorMessages.push(
                  `Failed to save need ${need.id}: ${err.message}`
                );
              }
            } else {
              console.warn("Skipping invalid need:", need);
            }
          }
  
          // Handle errors
          if (errorMessages.length > 0) {
            if (savedCount > 0) {
              console.warn("Partial save completed with errors:", errorMessages);
            } else {
              throw new Error(
                "Failed to save any goals or needs: " + errorMessages.join("; ")
              );
            }
          }
  
          return savedCount > 0; // Return success if at least one item was saved
        } catch (err) {
          console.error("Error in saveGoalsNeedsToBackend:", err);
          throw err;
        }
      },
      [fetchAPI, studentId]
    );
  
    // Primary submit handler function that ties everything together
    const handleSubmitGoalsNeeds = useCallback(
      async (
        goalsToSave = null,
        needsToSave = null,
        commentsToSave = null,
        showFeedback = true
      ) => {
        if (!isMounted.current) return;
  
        // Check if updating is already in progress
        if (isUpdating.current) return;
        isUpdating.current = true;
  
        if (showFeedback) {
          setIsLoading(true);
          setError(null);
          setSuccessMessage(null);
        }
  
        // Use provided values or fall back to component state
        const goals = goalsToSave !== null ? goalsToSave : selectedGoals;
        const needs = needsToSave !== null ? needsToSave : selectedNeeds;
        const comments =
          commentsToSave !== null ? commentsToSave : customComments;
  
        try {
          // Validate the data before submission
          if (!Array.isArray(goals) || !Array.isArray(needs)) {
            throw new Error("Invalid goals or needs data format");
          }
  
          // Format data for backend
          const formattedGoals = goals
            .map((goal) => {
              if (typeof goal === "object") {
                return {
                  id: goal.id,
                  description: goal.description,
                  moduleName: goal.moduleName,
                };
              } else if (typeof goal === "string") {
                const parts = goal.split(":");
                return {
                  id: parts.length > 1 ? parts[1] : null,
                  description: parts.length > 2 ? parts[2] : goal,
                  moduleName: parts.length > 0 ? parts[0] : "Unknown",
                };
              }
              return null;
            })
            .filter(Boolean);
  
          const formattedNeeds = needs
            .map((need) => {
              if (typeof need === "object") {
                return {
                  id: need.id,
                  description: need.description,
                  moduleName: need.moduleName,
                };
              } else if (typeof need === "string") {
                const parts = need.split(":");
                return {
                  id: parts.length > 1 ? parts[1] : null,
                  description: parts.length > 2 ? parts[2] : need,
                  moduleName: parts.length > 0 ? parts[0] : "Unknown",
                };
              }
              return null;
            })
            .filter(Boolean);
  
          // Log the data being submitted
          console.log("Submitting goals and needs:", {
            goals: formattedGoals,
            needs: formattedNeeds,
            comments,
          });
  
          // Save data to backend
          const saveResult = await saveGoalsNeedsToBackend(
            formattedGoals,
            formattedNeeds,
            comments
          );
  
          if (!saveResult) {
            throw new Error("Failed to save goals and needs to backend");
          }
  
          // Transform goals and needs for display
          const transformedGoals = formattedGoals.map((g) => g.description);
          const transformedNeeds = formattedNeeds.map((n) => n.description);
  
          // Update parent component with the saved data
          if (onGoalsNeedsChange && typeof onGoalsNeedsChange === "function") {
            onGoalsNeedsChange({
              goals: transformedGoals,
              needs: transformedNeeds,
              customComments: comments,
              hasData:
                transformedGoals.length > 0 ||
                transformedNeeds.length > 0 ||
                comments.trim() !== "",
            });
          }
  
          // Show success message if feedback is enabled
          if (showFeedback) {
            setSuccessMessage(
              "Your goals and needs have been saved successfully!"
            );
  
            // Hide success message after 3 seconds
            setTimeout(() => {
              if (isMounted.current) {
                setSuccessMessage(null);
              }
            }, 3000);
          }
  
          // Refresh the data from server to ensure UI is in sync
          await fetchStudentGoalsNeeds();
  
          return true;
        } catch (err) {
          console.error("Error saving goals and needs:", err);
          if (showFeedback) {
            setError(`Error saving goals and needs: ${err.message}`);
          }
          return false;
        } finally {
          if (showFeedback && isMounted.current) {
            setIsLoading(false);
          }
          isUpdating.current = false;
        }
      },
      [
        selectedGoals,
        selectedNeeds,
        customComments,
        onGoalsNeedsChange,
        saveGoalsNeedsToBackend,
        fetchStudentGoalsNeeds,
      ]
    );
  
    // Simplified notify parent function to prevent update loops
    const notifyParentOfChanges = useCallback(() => {
      // Skip if component is not mounted or no callback provided
      if (
        !isMounted.current ||
        !onGoalsNeedsChange ||
        typeof onGoalsNeedsChange !== "function"
      )
        return;
  
      // Transform data for parent component
      const transformedGoals = selectedGoals.map((goal) => getDisplayText(goal));
      const transformedNeeds = selectedNeeds.map((need) => getDisplayText(need));
  
      // Update the parent component with the transformed data immediately
      onGoalsNeedsChange({
        goals: transformedGoals,
        needs: transformedNeeds,
        customComments,
        hasData:
          transformedGoals.length > 0 ||
          transformedNeeds.length > 0 ||
          customComments.trim() !== "",
      });
    }, [
      selectedGoals,
      selectedNeeds,
      customComments,
      onGoalsNeedsChange,
      getDisplayText,
    ]);
  
    // Use useEffect with a simple trigger to notify parent without causing update loops
    const didMountRef = useRef(false);
    useEffect(() => {
      // Skip the first render to prevent unnecessary updates
      if (!didMountRef.current) {
        didMountRef.current = true;
        return;
      }
  
      if (isMounted.current) {
        // Use a timeout to break the potential update cycle
        const timeoutId = setTimeout(() => {
          notifyParentOfChanges();
        }, 0);
  
        return () => clearTimeout(timeoutId);
      }
    }, [selectedGoals, selectedNeeds, customComments, notifyParentOfChanges]);
  
    // Modified to fetch from the proper API endpoints with fallbacks
    useEffect(() => {
      // Skip if no modules selected or component is unmounted
      if (!selectedModules || selectedModules.length === 0 || !isMounted.current)
        return;
  
      // Check if modules have changed to avoid unnecessary API calls
      const modulesChanged =
        JSON.stringify(selectedModules) !==
        JSON.stringify(prevSelectedModulesRef.current);
      if (!modulesChanged && Object.keys(modulesData).length > 0) return;
  
      // Update ref for next comparison
      prevSelectedModulesRef.current = [...selectedModules];
  
      // Don't proceed if updating is in progress
      if (isUpdating.current) return;
      isUpdating.current = true;
  
      setIsLoading(true);
      setError(null);
  
      const fetchModulesGoalsNeeds = async () => {
        try {
          // Fetch goals and needs for each selected module
          const moduleDataPromises = selectedModules.map(async (module) => {
            // Extract the module name
            const moduleName = typeof module === "object" ? module.name : module;
  
            try {
              // Try all endpoints in sequence until one works
              // First try: student path for module data
              try {
                const data = await fetchAPI(
                  `${API_BASE_URL}/api/student/goals-needs/by-module-name/${encodeURIComponent(
                    moduleName
                  )}`
                );
                return {
                  moduleName,
                  goals: data.goals || [],
                  needs: data.needs || [],
                };
              } catch (err1) {
                console.log(
                  `First endpoint failed for ${moduleName}, trying next...`
                );
  
                // Second try: module-goals-needs endpoint
                try {
                  const data = await fetchAPI(
                    `${API_BASE_URL}/api/module-goals-needs/by-module-name/${encodeURIComponent(
                      moduleName
                    )}`
                  );
                  return {
                    moduleName,
                    goals: data.goals || [],
                    needs: data.needs || [],
                  };
                } catch (err2) {
                  console.log(
                    `Second endpoint failed for ${moduleName}, trying next...`
                  );
  
                  // Third try: student module type endpoint
                  const goals = await fetchAPI(
                    `${API_BASE_URL}/api/student/goals-needs/module/${encodeURIComponent(
                      moduleName
                    )}/type/goal`
                  );
                  const needs = await fetchAPI(
                    `${API_BASE_URL}/api/student/goals-needs/module/${encodeURIComponent(
                      moduleName
                    )}/type/need`
                  );
  
                  return {
                    moduleName,
                    goals: goals || [],
                    needs: needs || [],
                  };
                }
              }
            } catch (err) {
              console.error(`All endpoints failed for ${moduleName}:`, err);
              // Return fallback data as a last resort
              return {
                moduleName,
                goals: [
                  {
                    id: 1,
                    description: `Understand core concepts in ${moduleName}`,
                  },
                  {
                    id: 2,
                    description: `Apply theoretical knowledge in practical ${moduleName} scenarios`,
                  },
                ],
                needs: [
                  {
                    id: 6,
                    description: `Additional practice materials for ${moduleName}`,
                  },
                  {
                    id: 7,
                    description: `More examples of ${moduleName} applications`,
                  },
                ],
              };
            }
          });
  
          const moduleData = await Promise.allSettled(moduleDataPromises);
  
          if (!isMounted.current) return;
  
          // Process only fulfilled promises and ignore rejected ones
          const validModuleData = moduleData
            .filter((result) => result.status === "fulfilled")
            .map((result) => result.value);
  
          // Convert array to object for easy access
          const modulesDataObj = validModuleData.reduce((acc, moduleInfo) => {
            acc[moduleInfo.moduleName] = {
              goals: moduleInfo.goals,
              needs: moduleInfo.needs,
            };
            return acc;
          }, {});
  
          setModulesData(modulesDataObj);
        } catch (err) {
          if (isMounted.current) {
            console.error("Error fetching module data:", err);
            setError(`Error loading goals and needs: ${err.message}`);
  
            // Generate fallback data for each module if API completely fails
            const fallbackData = selectedModules.reduce((acc, module) => {
              const moduleName =
                typeof module === "object" ? module.name : module;
              acc[moduleName] = {
                goals: [
                  {
                    id: 1,
                    description: `Understand core concepts in ${moduleName}`,
                  },
                  {
                    id: 2,
                    description: `Apply theoretical knowledge in practical ${moduleName} scenarios`,
                  },
                  {
                    id: 3,
                    description: `Critical thinking about ${moduleName} problems`,
                  },
                ],
                needs: [
                  {
                    id: 6,
                    description: `Additional practice materials for ${moduleName}`,
                  },
                  {
                    id: 7,
                    description: `More examples of ${moduleName} applications`,
                  },
                  { id: 8, description: `Feedback on ${moduleName} assignments` },
                ],
              };
              return acc;
            }, {});
  
            setModulesData(fallbackData);
          }
        } finally {
          if (isMounted.current) {
            setIsLoading(false);
            isUpdating.current = false;
          }
        }
      };
  
      fetchModulesGoalsNeeds();
    }, [fetchAPI, selectedModules]);
  
    // Helper function to check if goal is selected
    const isGoalSelected = useCallback(
      (goalId, moduleName) => {
        // Convert goalId to string for consistent comparison
        const goalIdStr = goalId.toString();
        // Check if this goal is in selectedGoalsByModule
        return (
          selectedGoalsByModule[moduleName] &&
          selectedGoalsByModule[moduleName].includes(goalIdStr)
        );
      },
      [selectedGoalsByModule]
    );
  
    // Helper function to check if need is selected
    const isNeedSelected = useCallback(
      (needId, moduleName) => {
        // Convert needId to string for consistent comparison
        const needIdStr = needId.toString();
  
        // Check if this need is in selectedNeedsByModule
        return (
          selectedNeedsByModule[moduleName] &&
          selectedNeedsByModule[moduleName].includes(needIdStr)
        );
      },
      [selectedNeedsByModule]
    );
  
    // Helper function to count selected goals for a module
    const countGoalsForModule = useCallback(
      (moduleName) => {
        if (!selectedGoals || !Array.isArray(selectedGoals)) return 0;
  
        return selectedGoals.filter((goal) => {
          // Handle different possible formats of goal data
          if (typeof goal === "string") {
            return goal.startsWith(`${moduleName}:`);
          } else if (goal && typeof goal === "object" && goal.moduleName) {
            return goal.moduleName === moduleName;
          }
          return false;
        }).length;
      },
      [selectedGoals]
    );
  
    // Helper function to count selected needs for a module
    const countNeedsForModule = useCallback(
      (moduleName) => {
        if (!selectedNeeds || !Array.isArray(selectedNeeds)) return 0;
  
        return selectedNeeds.filter((need) => {
          // Handle different possible formats of need data
          if (typeof need === "string") {
            return need.startsWith(`${moduleName}:`);
          } else if (need && typeof need === "object" && need.moduleName) {
            return need.moduleName === moduleName;
          }
          return false;
        }).length;
      },
      [selectedNeeds]
    );
  
    // Handler for deleting a specific module's goals and needs
    const handleDeleteModuleGoalsNeeds = useCallback(
      async (moduleName) => {
        if (!isMounted.current) return;
        if (
          !window.confirm(
            `Are you sure you want to delete all goals and needs for ${moduleName}?`
          )
        )
          return;
  
        if (isUpdating.current) return;
        isUpdating.current = true;
  
        setIsLoading(true);
        setError(null);
  
        try {
          // Update local state to remove this module's goals and needs
          const updatedGoals = selectedGoals.filter((g) => {
            if (typeof g === "string") return !g.startsWith(`${moduleName}:`);
            if (g && typeof g === "object") return g.moduleName !== moduleName;
            return true;
          });
  
          const updatedNeeds = selectedNeeds.filter((n) => {
            if (typeof n === "string") return !n.startsWith(`${moduleName}:`);
            if (n && typeof n === "object") return n.moduleName !== moduleName;
            return true;
          });
  
          // Update state with filtered data
          setSelectedGoals(updatedGoals);
          setSelectedNeeds(updatedNeeds);
  
          // Also update the by-module tracking for dropdowns
          const updatedGoalsByModule = { ...selectedGoalsByModule };
          delete updatedGoalsByModule[moduleName];
          setSelectedGoalsByModule(updatedGoalsByModule);
  
          const updatedNeedsByModule = { ...selectedNeedsByModule };
          delete updatedNeedsByModule[moduleName];
          setSelectedNeedsByModule(updatedNeedsByModule);
          console.log(
            "Updated goals and needs by module:",
            selectedGoalsByModule
          );
  
          // Now save the updated selections to the backend
          await handleSubmitGoalsNeeds(
            updatedGoals,
            updatedNeeds,
            customComments,
            false
          );
  
          if (isMounted.current) {
            setSuccessMessage(
              `Goals and needs for ${moduleName} have been deleted.`
            );
  
            // Hide success message after 3 seconds
            setTimeout(() => {
              if (isMounted.current) {
                setSuccessMessage(null);
              }
            }, 3000);
          }
        } catch (err) {
          console.error("Error deleting module goals and needs:", err);
          if (isMounted.current) {
            setError(`Error deleting goals and needs: ${err.message}`);
          }
        } finally {
          if (isMounted.current) {
            setIsLoading(false);
            isUpdating.current = false;
          }
        }
      },
      [
        selectedGoals,
        selectedNeeds,
        selectedGoalsByModule,
        selectedNeedsByModule,
        customComments,
        handleSubmitGoalsNeeds,
      ]
    );
  
    // Handler for deleting all goals and needs
    const handleDeleteAllGoalsNeeds = useCallback(async () => {
      if (!isMounted.current) return;
      if (!window.confirm("Are you sure you want to delete all goals and needs?"))
        return;
  
      if (isUpdating.current) return;
      isUpdating.current = true;
  
      setIsLoading(true);
      setError(null);
  
      try {
        // Convert student ID to a number
        const numericStudentId = Number(studentId);
        if (isNaN(numericStudentId)) {
          throw new Error("Invalid student ID: must be a number");
        }
  
        // Make API request to delete all goals and needs for this student
        await fetchAPI(
          `${API_BASE_URL}/api/students/${numericStudentId}/goals-needs`,
          {
            method: "DELETE",
          }
        );
  
        // Clear the local state after successful deletion
        setSelectedGoals([]);
        setSelectedNeeds([]);
        setSelectedGoalsByModule({});
        setSelectedNeedsByModule({});
        setCustomComments("");
  
        // Notify parent component that data has changed - immediately
        if (onGoalsNeedsChange && typeof onGoalsNeedsChange === "function") {
          onGoalsNeedsChange({
            goals: [],
            needs: [],
            customComments: "",
            hasData: false,
            deleted: true, // Signal that this was a deletion operation
          });
        }
  
        setSuccessMessage("All goals and needs have been deleted.");
  
        // Hide success message after 3 seconds
        setTimeout(() => {
          if (isMounted.current) {
            setSuccessMessage(null);
          }
        }, 3000);
      } catch (err) {
        console.error("Error deleting goals and needs:", err);
        if (isMounted.current) {
          setError(`Error deleting goals and needs: ${err.message}`);
        }
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
          isUpdating.current = false;
        }
      }
    }, [onGoalsNeedsChange, fetchAPI, studentId]);
  
    // Fixed: Handler for goal dropdown change
    const handleGoalDropdownChange = useCallback(
      (e, moduleName) => {
        if (!isMounted.current) return;
  
        const goalId = e.target.value;
        if (!goalId) return; // If empty selection, do nothing
  
        // Find the goal object
        const goal = modulesData[moduleName]?.goals.find((g) => {
          // Handle both string and number IDs
          const goalIdStr = g.id?.toString();
          return goalIdStr === goalId.toString();
        });
  
        if (!goal) return;
  
        // Check if we already have this goal selected
        const isAlreadySelected = selectedGoals.some((g) => {
          if (typeof g === "object") {
            return (
              g.id?.toString() === goal.id?.toString() &&
              g.moduleName === moduleName
            );
          } else if (typeof g === "string") {
            const parts = g.split(":");
            return (
              parts.length > 1 &&
              parts[0] === moduleName &&
              parts[1] === goal.id?.toString()
            );
          }
          return false;
        });
  
        // Create a new array with the updated goals
        let updatedGoals;
        let updatedGoalsByModule = { ...selectedGoalsByModule };
  
        // If already selected, remove it
        if (isAlreadySelected) {
          updatedGoals = selectedGoals.filter((g) => {
            if (typeof g === "object") {
              return !(
                g.id?.toString() === goal.id?.toString() &&
                g.moduleName === moduleName
              );
            } else if (typeof g === "string") {
              const parts = g.split(":");
              return !(
                parts.length > 1 &&
                parts[0] === moduleName &&
                parts[1] === goal.id?.toString()
              );
            }
            return true;
          });
  
          // Also remove from the by-module tracking
          if (updatedGoalsByModule[moduleName]) {
            updatedGoalsByModule[moduleName] = updatedGoalsByModule[
              moduleName
            ].filter((id) => id !== goalId.toString());
            if (updatedGoalsByModule[moduleName].length === 0) {
              delete updatedGoalsByModule[moduleName];
            }
          }
        } else {
          // Check if we already have 2 goals for this module
          const existingGoalsCount = countGoalsForModule(moduleName);
  
          if (existingGoalsCount >= 2) {
            // If we already have 2 goals, show an alert
            alert(`You can only select up to 2 goals for ${moduleName}`);
            return;
          }
  
          // Add the new selection with full goal object
          const goalObject = {
            id: goal.id,
            description: goal.description,
            moduleName: moduleName,
          };
          updatedGoals = [...selectedGoals, goalObject];
  
          // Add to by-module tracking for dropdown persistence
          if (!updatedGoalsByModule[moduleName]) {
            updatedGoalsByModule[moduleName] = [];
          }
          if (!updatedGoalsByModule[moduleName].includes(goalId.toString())) {
            updatedGoalsByModule[moduleName].push(goalId.toString());
          }
        }
  
        // Update state with the new arrays
        setSelectedGoals(updatedGoals);
        setSelectedGoalsByModule(updatedGoalsByModule);
  
        // Log for debugging
        console.log("Updated goals:", updatedGoals);
        console.log("Updated goals by module:", updatedGoalsByModule);
      },
      [modulesData, selectedGoals, selectedGoalsByModule, countGoalsForModule]
    );
  
    // Fixed: Handler for need dropdown selection
    const handleNeedDropdownChange = useCallback(
      (e, moduleName) => {
        if (!isMounted.current) return;
  
        const needId = e.target.value;
        if (!needId) return; // If empty selection, do nothing
  
        // Find the need object
        const need = modulesData[moduleName]?.needs.find((n) => {
          // Handle both string and number IDs
          const needIdStr = n.id?.toString();
          return needIdStr === needId.toString();
        });
  
        if (!need) return;
  
        // Check if we already have this need selected
        const isAlreadySelected = selectedNeeds.some((n) => {
          if (typeof n === "object") {
            return (
              n.id?.toString() === need.id?.toString() &&
              n.moduleName === moduleName
            );
          } else if (typeof n === "string") {
            const parts = n.split(":");
            return (
              parts.length > 1 &&
              parts[0] === moduleName &&
              parts[1] === need.id?.toString()
            );
          }
          return false;
        });
  
        // Create a new array with the updated needs
        let updatedNeeds;
        let updatedNeedsByModule = { ...selectedNeedsByModule };
  
        // If already selected, remove it
        if (isAlreadySelected) {
          updatedNeeds = selectedNeeds.filter((n) => {
            if (typeof n === "object") {
              return !(
                n.id?.toString() === need.id?.toString() &&
                n.moduleName === moduleName
              );
            } else if (typeof n === "string") {
              const parts = n.split(":");
              return !(
                parts.length > 1 &&
                parts[0] === moduleName &&
                parts[1] === need.id?.toString()
              );
            }
            return true;
          });
  
          // Also remove from the by-module tracking
          if (updatedNeedsByModule[moduleName]) {
            updatedNeedsByModule[moduleName] = updatedNeedsByModule[
              moduleName
            ].filter((id) => id !== needId.toString());
            if (updatedNeedsByModule[moduleName].length === 0) {
              delete updatedNeedsByModule[moduleName];
            }
          }
        } else {
          // Check if we already have 2 needs for this module
          const existingNeedsCount = countNeedsForModule(moduleName);
  
          if (existingNeedsCount >= 2) {
            // If we already have 2 needs, show an alert
            alert(`You can only select up to 2 needs for ${moduleName}`);
            return;
          }
  
          // Add the new selection with full need object
          const needObject = {
            id: need.id,
            description: need.description,
            moduleName: moduleName,
          };
          updatedNeeds = [...selectedNeeds, needObject];
  
          // Add to by-module tracking for dropdown persistence
          if (!updatedNeedsByModule[moduleName]) {
            updatedNeedsByModule[moduleName] = [];
          }
          if (!updatedNeedsByModule[moduleName].includes(needId.toString())) {
            updatedNeedsByModule[moduleName].push(needId.toString());
          }
        }
  
        // Update state with the new array
        setSelectedNeeds(updatedNeeds);
        setSelectedNeedsByModule(updatedNeedsByModule);
  
        // Log for debugging
        console.log("Updated needs:", updatedNeeds);
        console.log("Updated needs by module:", updatedNeedsByModule);
      },
      [modulesData, selectedNeeds, selectedNeedsByModule, countNeedsForModule]
    );
  
    // Check if modules are selected
    const areModulesSelected = useMemo(
      () => selectedModules && selectedModules.length > 0,
      [selectedModules]
    );
  
    // Handler for chart creation to store reference
    const handleChartCreated = useCallback(
      (chart) => {
        // First, clean up any existing chart to prevent memory leaks
        if (chartInstanceRef.current) {
          chartInstanceRef.current.destroy();
        }
  
        // Store the chart instance in our ref
        chartInstanceRef.current = chart;
        console.log(`Chart created with ID: ${uniqueChartId}`);
      },
      [uniqueChartId]
    );
  
    // Prepare chart data for the pie chart - memoize to prevent unnecessary rerenders
    const needsChartData = useMemo(() => {
      // Safe transformation of goals and needs for chart display
      const displayLabels = [
        ...selectedGoals.map(getDisplayText),
        ...selectedNeeds.map(getDisplayText),
      ].filter(Boolean); // Filter out any undefined or empty values
  
      if (displayLabels.length === 0) {
        return {
          labels: ["No selections"],
          datasets: [
            {
              data: [100],
              backgroundColor: ["#e9ecef"],
            },
          ],
        };
      }
  
      const dataPoints = Array(displayLabels.length).fill(
        100 / displayLabels.length
      );
  
      // Create a color array that is stable across renders by mapping to index
      const colorPalette = [
        "#ff6384",
        "#36a2eb",
        "#cc65fe",
        "#ffcd56",
        "#4bc0c0",
        "#9966ff",
        "#ff9f40",
        "#4dc9f6",
        "#f67019",
        "#f53794",
        "#537bc4",
        "#acc236",
      ];
  
      return {
        labels: displayLabels,
        datasets: [
          {
            data: dataPoints,
            backgroundColor: displayLabels.map(
              (_, index) => colorPalette[index % colorPalette.length]
            ),
          },
        ],
      };
    }, [selectedGoals, selectedNeeds, getDisplayText]);
  
    // Chart options with better handling of tooltips and responsiveness
    const chartOptions = useMemo(
      () => ({
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 300, // Short animation for smooth updates
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: function (context) {
                const label = context.label || "";
                const value = context.parsed || 0;
                return `${label}: ${value.toFixed(1)}%`;
              },
            },
          },
          legend: {
            display: true,
            position: "bottom",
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
  
    // IMPROVED: Handler for custom comments change
    const handleCommentsChange = useCallback((e) => {
      const newComments = e.target.value;
      setCustomComments(newComments);
    }, []);
  
    // FIXED: Separate handler for tag removal to prevent update loops
    const handleRemoveGoal = useCallback(
      (goalToRemove) => {
        // Create a new array without this goal
        const updatedGoals = selectedGoals.filter((g) => {
          if (typeof g === "string" && typeof goalToRemove === "string") {
            return g !== goalToRemove;
          }
          if (typeof g === "object" && typeof goalToRemove === "object") {
            return g.id !== goalToRemove.id;
          }
          return g !== goalToRemove;
        });
  
        // Also update the by-module tracking
        let updatedGoalsByModule = { ...selectedGoalsByModule };
        if (typeof goalToRemove === "string") {
          const parts = goalToRemove.split(":");
          if (parts.length > 1) {
            const moduleName = parts[0];
            const goalId = parts[1];
            if (updatedGoalsByModule[moduleName]) {
              updatedGoalsByModule[moduleName] = updatedGoalsByModule[
                moduleName
              ].filter((id) => id !== goalId);
              if (updatedGoalsByModule[moduleName].length === 0) {
                delete updatedGoalsByModule[moduleName];
              }
            }
          }
        }
  
        // Update state with the new array
        setSelectedGoals(updatedGoals);
        setSelectedGoalsByModule(updatedGoalsByModule);
      },
      [selectedGoals, selectedGoalsByModule]
    );
  
    const handleRemoveNeed = useCallback(
      (needToRemove) => {
        // Create a new array without this need
        const updatedNeeds = selectedNeeds.filter((n) => {
          if (typeof n === "string" && typeof needToRemove === "string") {
            return n !== needToRemove;
          }
          if (typeof n === "object" && typeof needToRemove === "object") {
            return n.id !== needToRemove.id;
          }
          return n !== needToRemove;
        });
  
        // Also update the by-module tracking
        let updatedNeedsByModule = { ...selectedNeedsByModule };
        if (typeof needToRemove === "string") {
          const parts = needToRemove.split(":");
          if (parts.length > 1) {
            const moduleName = parts[0];
            const needId = parts[1];
            if (updatedNeedsByModule[moduleName]) {
              updatedNeedsByModule[moduleName] = updatedNeedsByModule[
                moduleName
              ].filter((id) => id !== needId);
              if (updatedNeedsByModule[moduleName].length === 0) {
                delete updatedNeedsByModule[moduleName];
              }
            }
          }
        }
  
        // Update state with the new array
        setSelectedNeeds(updatedNeeds);
        setSelectedNeedsByModule(updatedNeedsByModule);
        console.log("Updated needs and needs by module:", selectedGoalsByModule);
      },
      [selectedNeeds, selectedNeedsByModule]
    );
  
    // Add PropTypes to fix ESLint errors
    GoalsNeeds.propTypes = {
      selectedModules: PropTypes.array,
      studentData: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        goalSelections: PropTypes.array,
        needSelections: PropTypes.array,
        customComments: PropTypes.string,
      }),
      onGoalsNeedsChange: PropTypes.func,
      chartKey: PropTypes.string,
    };
  
    // Add default props
    GoalsNeeds.defaultProps = {
      selectedModules: [],
      studentData: {
        id: null,
        goalSelections: [],
        needSelections: [],
        customComments: "",
      },
      onGoalsNeedsChange: () => {},
      chartKey: "default",
    };
  
    return (
      <div className="goals-needs-container">
        <div className="goals-needs-header">
          <h3>Goals and Needs</h3>
          {selectedModules && selectedModules.length > 0 && (
            <button
              onClick={handleDeleteAllGoalsNeeds}
              className="delete-all-button"
              disabled={isLoading || isUpdating.current}
            >
              Delete All
            </button>
          )}
        </div>
  
        {!areModulesSelected ? (
          <div className="progress-placeholder">
            <div className="placeholder-icon">📚</div>
            <h2 className="placeholder-title">Please Select Your Modules</h2>
            <p className="placeholder-text">
              Goals and needs information will be displayed once you have selected
              your modules.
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
              const moduleName =
                typeof module === "object" ? module.name : module;
              return (
                <div
                  key={`module-goals-${moduleIndex}`}
                  className="module-section"
                >
                  <div className="module-header">
                    <h4>{moduleName} Goals</h4>
                    <div className="module-actions">
                      <div className="selection-count">
                        {countGoalsForModule(moduleName)}/2 selected
                      </div>
                      <button
                        onClick={() => handleDeleteModuleGoalsNeeds(moduleName)}
                        className="delete-module-button"
                        disabled={countGoalsForModule(moduleName) === 0}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="dropdown-container">
                    <select
                      className="dropdown-select"
                      onChange={(e) => handleGoalDropdownChange(e, moduleName)}
                      value=""
                    >
                      <option value="">Select a Goal</option>
                      {modulesData[moduleName]?.goals.map((goal, i) => (
                        <option key={`goal-option-${i}`} value={goal.id}>
                          {getDescription(goal)}
                        </option>
                      ))}
                    </select>
                  </div>
  
                  {/* Display selected goals for this module */}
                  <div className="selected-module-items">
                    {selectedGoals
                      .filter((goal) => {
                        if (typeof goal === "object") {
                          return goal.moduleName === moduleName;
                        } else if (typeof goal === "string") {
                          return goal.startsWith(`${moduleName}:`);
                        }
                        return false;
                      })
                      .map((goal, idx) => (
                        <div
                          key={`selected-goal-${idx}`}
                          className="selected-tag"
                        >
                          <span className="tag-text">{getDisplayText(goal)}</span>
                          <button
                            onClick={() => handleRemoveGoal(goal)}
                            className="remove-tag-button"
                            aria-label={`Remove ${getDisplayText(goal)}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
  
            {/* Needs Section */}
            <div className="section-title">Select Need (0-2 per module)</div>
  
            {selectedModules.map((module, moduleIndex) => {
              const moduleName =
                typeof module === "object" ? module.name : module;
              return (
                <div
                  key={`module-needs-${moduleIndex}`}
                  className="module-section"
                >
                  <div className="module-header">
                    <h4>{moduleName} Needs</h4>
                    <div className="module-actions">
                      <div className="selection-count">
                        {countNeedsForModule(moduleName)}/2 selected
                      </div>
                      <button
                        onClick={() => handleDeleteModuleGoalsNeeds(moduleName)}
                        className="delete-module-button"
                        disabled={countNeedsForModule(moduleName) === 0}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="dropdown-container">
                    <select
                      className="dropdown-select"
                      onChange={(e) => handleNeedDropdownChange(e, moduleName)}
                      value=""
                    >
                      <option value="">Select a Need</option>
                      {modulesData[moduleName]?.needs.map((need, i) => (
                        <option key={`need-option-${i}`} value={need.id}>
                          {getDescription(need)}
                        </option>
                      ))}
                    </select>
                  </div>
  
                  {/* Display selected needs for this module */}
                  <div className="selected-module-items">
                    {selectedNeeds
                      .filter((need) => {
                        if (typeof need === "object") {
                          return need.moduleName === moduleName;
                        } else if (typeof need === "string") {
                          return need.startsWith(`${moduleName}:`);
                        }
                        return false;
                      })
                      .map((need, idx) => (
                        <div
                          key={`selected-need-${idx}`}
                          className="selected-tag"
                        >
                          <span className="tag-text">{getDisplayText(need)}</span>
                          <button
                            onClick={() => handleRemoveNeed(need)}
                            className="remove-tag-button"
                            aria-label={`Remove ${getDisplayText(need)}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
  
            {/* Chart Display */}
            {(selectedGoals.length > 0 || selectedNeeds.length > 0) && (
              <div className="chart-container">
                <ChartWrapper
                  chartId={uniqueChartId}
                  chartType="pie"
                  data={needsChartData}
                  options={chartOptions}
                  ariaLabel="Goals and needs pie chart"
                  onChartRef={handleChartCreated}
                />
              </div>
            )}
  
            {/* Your Selections */}
            <div className="section-title">Your Selections</div>
  
            <div className="selected-items-container">
              {selectedModules.map((module, moduleIndex) => {
                const moduleName =
                  typeof module === "object" ? module.name : module;
  
                // Get goals and needs for this module with type checking
                const moduleGoals = selectedGoals.filter((g) => {
                  if (typeof g === "string")
                    return g.startsWith(`${moduleName}:`);
                  if (g && typeof g === "object")
                    return g.moduleName === moduleName;
                  return false;
                });
  
                const moduleNeeds = selectedNeeds.filter((n) => {
                  if (typeof n === "string")
                    return n.startsWith(`${moduleName}:`);
                  if (n && typeof n === "object")
                    return n.moduleName === moduleName;
                  return false;
                });
  
                if (moduleGoals.length === 0 && moduleNeeds.length === 0) {
                  return null;
                }
  
                return (
                  <div
                    key={`summary-${moduleIndex}`}
                    className="module-selections"
                  >
                    {moduleGoals.map((goal, i) => (
                      <div key={`goal-tag-${i}`} className="selected-tag">
                        <span className="tag-text">{getDisplayText(goal)}</span>
                        <button
                          onClick={() => handleRemoveGoal(goal)}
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
                          onClick={() => handleRemoveNeed(need)}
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
                onChange={handleCommentsChange}
                placeholder="Enter any additional goals or needs not listed above..."
                rows="4"
              ></textarea>
            </div>
  
            <button
              className="submit-button"
              onClick={() => handleSubmitGoalsNeeds()}
              disabled={isLoading || isUpdating.current}
            >
              Submit
            </button>
          </div>
        )}
  
        <style jsx global>{`
          /* Main Container */
          .goals-needs-container {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
              Helvetica, Arial, sans-serif;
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
  
          .delete-all-button:hover:not(:disabled) {
            background-color: #c0392b;
          }
  
          .delete-all-button:disabled {
            background-color: #e0e0e0;
            color: #a0a0a0;
            cursor: not-allowed;
          }
  
          .delete-module-button {
            background-color: #e74c3c;
            color: white;
            border: none;
            border-radius: 4px;
            padding: 5px 10px;
            font-size: 12px;
            cursor: pointer;
            transition: background-color 0.2s;
          }
  
          .delete-module-button:hover:not(:disabled) {
            background-color: #c0392b;
          }
  
          .delete-module-button:disabled {
            background-color: #e0e0e0;
            color: #a0a0a0;
            cursor: not-allowed;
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
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
            border: 1px solid #e9ecef;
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
  
          /* Selected module items */
          .selected-module-items {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 10px;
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
  
          .submit-button:hover:not(:disabled) {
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
  
  export default React.memo(GoalsNeeds);
  