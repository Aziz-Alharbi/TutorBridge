import React, {
  useEffect,
  useReducer,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import "./Progress.css";

// Import all components from the same directory
import ProgressOverview from "./ProgressOverview";
import GradesCard from "./GradesCard";
import ModuleSelection from "./ModuleSelection";
import GoalsNeeds from "./GoalsNeeds";
import TutorDashboard from "./TutorDashboard";
import StudentProgress from "./StudentProgress";
import StudentNeeds from "./StudentNeeds";
import StudentTracker from "./StudentTracker";
import GradeForm, { letterGradeToNumeric } from "./GradeForm";

// Define initial state for reducer
const initialState = {
  studentData: {
    name: "",
    tutor: "",
    progress: [0, 0],
    grades: [0, 0, 0],
    letterGrades: {},
    gradesSubmitted: false,
    modules: [33, 33, 34],
    needs: [25, 25, 25, 25],
    tracker: [0, 0, 0],
    goalSelections: [],
    needSelections: [],
    selectionSubmitted: false,
    moduleDetails: [
      {
        name: "Module 1",
        progress: 0,
        description: "Introduction to the Subject",
      },
      { name: "Module 2", progress: 0, description: "Core Concepts" },
      { name: "Module 3", progress: 0, description: "Advanced Topics" },
    ],
  },
  selectedModules: [],
  selectedGoals: [],
  selectedNeeds: [],
  tutorStudents: [],
  needsChartLabels: ["Algorithms", "Usability", "Development", "Other"],
  needsChartData: [25, 25, 25, 25],
};

// Define reducer function to manage state updates in a consolidated way
function dataReducer(state, action) {
  switch (action.type) {
    case "UPDATE_STUDENT_DATA":
      return {
        ...state,
        studentData: { ...state.studentData, ...action.payload },
      };
    case "SET_SELECTED_MODULES":
      return { ...state, selectedModules: action.payload };
    case "SET_SELECTED_GOALS":
      return { ...state, selectedGoals: action.payload };
    case "SET_SELECTED_NEEDS":
      return { ...state, selectedNeeds: action.payload };
    case "SET_TUTOR_STUDENTS":
      return { ...state, tutorStudents: action.payload };
    case "SET_CHART_DATA":
      return {
        ...state,
        needsChartLabels: action.payload.labels,
        needsChartData: action.payload.data,
      };
    case "CLEAR_TUTOR_RELATIONSHIP":
      return {
        ...state,
        studentData: {
          ...state.studentData,
          tutor: "",
        },
      };
    case "FULL_UPDATE":
      return {
        ...state,
        ...action.payload,
      };
    case "BATCH_UPDATE": // Action type for batched updates
      return {
        ...state,
        ...action.payload,
      };
    default:
      return state;
  }
}

// Utility function for debouncing function calls
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
};

function ProgressTracking() {
  // Create a mutable ref to store the students data that can be modified
  // without triggering re-renders when we don't need them
  const studentsDataRef = useRef({});

  // Add a ref to track if component is mounted to prevent state updates after unmount
  const isMounted = useRef(true);

  // API request states
  const [isLoading, setIsLoading] = useState(false);
  const apiControllers = useRef({});
  const apiCache = useRef({}); // Add cache for API responses

  // Use reducer instead of multiple useState hooks
  const [state, dispatch] = useReducer(dataReducer, initialState);
  const {
    selectedModules,
    selectedGoals,
    selectedNeeds,
    tutorStudents,
    needsChartLabels,
    needsChartData,
  } = state;

  const [studentData, setStudentData] = useState({});
  // States that still need individual useState hooks
  const [userRole, setUserRole] = useState(
    localStorage.getItem("userRole") || "student"
  );
  const [selectedStudent, setSelectedStudent] = useState(
    localStorage.getItem("selectedStudent") || ""
  );
  const [selectedStudentId, setSelectedStudentId] = useState(
    localStorage.getItem("selectedStudentId") || ""
  );
  const [selectedTutor, setSelectedTutor] = useState(
    localStorage.getItem("selectedTutor") || ""
  );

  // Module states
  const [modulesList, setModulesList] = useState([]);
  const [modulesWithIds, setModulesWithIds] = useState([]);
  const [isModulesLoading, setIsModulesLoading] = useState(true);
  const [modulesError, setModulesError] = useState(null);
  const [savedModules, setSavedModules] = useState([]);

  // UI states
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [showTutorNotification, setShowTutorNotification] = useState(false);
  const [tutorNotification, setTutorNotification] = useState("");
  const [isPageInitialized, setIsPageInitialized] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false); // State to prevent flickering
  const [lastUpdateTime, setLastUpdateTime] = useState(0); // For tracking updates

  // Track last updated data to prevent redundant API calls
  const [lastDataUpdate, setLastDataUpdate] = useState(0);

  // Add state for goals/needs update that will be passed to StudentNeeds
  const [goalsNeedsUpdate, setGoalsNeedsUpdate] = useState(null);

  // Add state to prevent overlapping updates
  const isUpdating = useRef(false);

  // Track chart rendering to prevent flickering
  const chartRenderCount = useRef(0);
  const lastChartUpdate = useRef(0);

  // Grade state
  const [moduleGrades, setModuleGrades] = useState({
    "Module 1": "",
    "Module 2": "",
    "Module 3": "",
  });

  // Get current student ID - memoized to prevent recalculation
  const currentStudentId = useMemo(() => {
    return localStorage.getItem("userRole") === "student"
      ? localStorage.getItem("userId")
      : localStorage.getItem("selectedStudentId");
  }, []);

  // Get current tutor ID - memoized to prevent recalculation
  const currentTutorId = useMemo(() => {
    return localStorage.getItem("userId");
  }, []);

  // Generate stable chart keys to prevent chart ID conflicts
  const chartKeys = useMemo(() => {
    return {
      progressOverviewKey: `progress-overview-${
        selectedStudent || "default"
      }-${Date.now()}`,
    };
  }, [selectedStudent]);

  // Memoize chart data to prevent unnecessary re-renders
  const memoizedChartLabels = useMemo(
    () => [...needsChartLabels],
    [needsChartLabels]
  );
  const memoizedChartData = useMemo(
    () => [...needsChartData],
    [needsChartData]
  );

  // Display temporary message
  const showTemporaryMessage = useCallback((msg) => {
    if (!isMounted.current) return;

    setMessage(msg);
    setShowMessage(true);
    setTimeout(() => {
      if (isMounted.current) {
        setShowMessage(false);
      }
    }, 3000);
  }, []);

  // Optimized fetch function with caching and cancelation support
  const regularFetch = useCallback(async (url, options = {}) => {
    // Don't proceed if not mounted
    if (!isMounted.current) return null;

    // Create a cache key based on URL and method
    const cacheKey = `${options.method || "GET"}-${url}`;

    // Check cache for GET requests if cache isn't disabled
    if (
      (options.method === undefined || options.method === "GET") &&
      !options.bypassCache
    ) {
      const currentTime = Date.now();
      const cachedResponse = apiCache.current[cacheKey];

      // Use cached response if it exists and is less than 30 seconds old
      if (cachedResponse && currentTime - cachedResponse.timestamp < 30000) {
        console.log(`Using cached response for ${url}`);
        return cachedResponse.data;
      }
    }

    // Cancel previous request for this endpoint if it exists
    if (apiControllers.current[cacheKey]) {
      apiControllers.current[cacheKey].abort();
    }

    // Create a new controller for this request
    const controller = new AbortController();
    apiControllers.current[cacheKey] = controller;

    try {
      console.log(`Fetching from ${url}`);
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

      // Remove the controller once the request is complete
      delete apiControllers.current[cacheKey];

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();

      // Cache the response for GET requests
      if (options.method === undefined || options.method === "GET") {
        apiCache.current[cacheKey] = {
          data,
          timestamp: Date.now(),
        };
      }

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

  // Debounced API request to prevent rapid consecutive calls
  const debouncedFetch = useMemo(
    () => debounce((url, options) => regularFetch(url, options), 300),
    [regularFetch]
  );

  // Helper function to extract display text from goal/need string - memoized
  const getDisplayText = useCallback((value) => {
    if (!value) return "";
    const parts = value.split(":");
    return parts.length > 2
      ? parts[2]
      : typeof value === "string"
      ? value
      : String(value);
  }, []);

  // Transform selections for display - memoized
  const transformSelections = useCallback(
    (selections) => {
      if (!selections || !Array.isArray(selections)) return [];
      return selections.map((item) =>
        typeof item === "string" && item.includes(":")
          ? getDisplayText(item)
          : item
      );
    },
    [getDisplayText]
  );

  // Fetch tutor details by ID
  const fetchTutorDetails = useCallback(
    async (tutorId) => {
      if (!tutorId || !isMounted.current) {
        // If no tutorId, use the userName from localStorage
        const userName = localStorage.getItem("userName") || "";
        if (userName) {
          // Don't set selectedTutor directly to avoid UI flicker - wait until data is fully loaded
          return userName;
        }
        return null;
      }

      try {
        console.log(`Fetching tutor details for ID: ${tutorId}`);
        const tutor = await regularFetch(
          `http://localhost:8080/api/tutors/${tutorId}`
        );

        if (!isMounted.current) return null;

        if (tutor) {
          const tutorName = `${tutor.firstName} ${tutor.lastName}`;
          console.log(`Found tutor: ${tutorName}`);
          // Don't set selectedTutor directly to avoid UI flicker - wait until data is fully loaded
          return tutorName;
        }

        // If no tutor found, use the userName from localStorage
        const userName = localStorage.getItem("userName") || "";
        if (userName) {
          return userName;
        }
        return null;
      } catch (error) {
        console.error("Error fetching tutor details:", error);

        // Fall back to userName in localStorage
        const userName = localStorage.getItem("userName") || "";
        if (userName) {
          return userName;
        }
        return null;
      }
    },
    [regularFetch]
  );

  // Optimized function to fetch students with confirmed bookings for a tutor
  const fetchConfirmedStudents = useCallback(
    async (tutorId) => {
      if (!tutorId || !isMounted.current) return [];

      try {
        console.log(`Fetching confirmed students for tutor ID: ${tutorId}`);

        // Use the direct fetch with a cache key suffix for cache busting when needed
        const cacheBuster = isUpdating.current ? `?_=${Date.now()}` : "";
        const response = await regularFetch(
          `http://localhost:8080/api/tutors/${tutorId}/students-with-confirmed-bookings${cacheBuster}`
        );

        if (!isMounted.current) return []; // Exit if component unmounted

        console.log("API Response for confirmed students:", response);

        if (Array.isArray(response) && response.length > 0) {
          // Transform the API response to match the format needed for the UI
          const studentData = response.map((student) => {
            const firstName = student.firstName || "";
            const lastName = student.lastName || "";
            const studentName = `${firstName} ${lastName}`.trim();
            const studentId = student.id || student.studentId;

            console.log(
              `Processing student: ${studentName} (ID: ${studentId})`
            );

            // If we don't have this student in our ref data yet, create a placeholder
            if (!studentsDataRef.current[studentName]) {
              studentsDataRef.current[studentName] = {
                name: studentName,
                id: studentId,
                tutor: selectedTutor,
                progress: [50, 50], // Default values
                grades: [0, 0, 0],
                letterGrades: {},
                gradesSubmitted: false,
                modules: [33, 33, 34],
                needs: [25, 25, 25, 25],
                tracker: [0, 0, 0],
                goalSelections: [],
                needSelections: [],
                selectionSubmitted: false,
                moduleDetails: [
                  {
                    name: "Module 1",
                    progress: 0,
                    description: "Introduction to the Subject",
                  },
                  {
                    name: "Module 2",
                    progress: 0,
                    description: "Core Concepts",
                  },
                  {
                    name: "Module 3",
                    progress: 0,
                    description: "Advanced Topics",
                  },
                ],
              };
            }

            return { name: studentName, id: studentId };
          });

          const studentNames = studentData.map((s) => s.name);

          console.log("Setting tutorStudents to:", studentNames);
          setStudentData(studentData);

          // Only update if the data has actually changed
          if (JSON.stringify(studentNames) !== JSON.stringify(tutorStudents)) {
            dispatch({ type: "SET_TUTOR_STUDENTS", payload: studentNames });
          }

          if (
            studentData.length > 0 &&
            (!selectedStudent || !studentNames.includes(selectedStudent))
          ) {
            const firstStudent = studentData[0];
            setSelectedStudent(firstStudent.name);
            setSelectedStudentId(firstStudent.id);
            localStorage.setItem("selectedStudent", firstStudent.name);
            localStorage.setItem("selectedStudentId", firstStudent.id);
          }

          setLastDataUpdate(Date.now());
          return studentNames;
        } else {
          console.log("No confirmed students found for this tutor");

          // Only update if the current value is not already an empty array
          if (tutorStudents.length > 0) {
            dispatch({ type: "SET_TUTOR_STUDENTS", payload: [] });
          }

          // Only clear selected student if there was a previous selection
          if (selectedStudent) {
            setSelectedStudent("");
            setSelectedStudentId("");
            localStorage.removeItem("selectedStudent");
            localStorage.removeItem("selectedStudentId");
          }

          return [];
        }
      } catch (error) {
        console.error(
          "Error fetching students with confirmed bookings:",
          error
        );

        // Do not clear tutorStudents on error to prevent UI flickering
        return tutorStudents;
      }
    },
    [regularFetch, selectedTutor, tutorStudents, selectedStudent]
  );

  // Fetch tutor for a student based on confirmed bookings - optimized
  const fetchTutorForStudent = useCallback(
    async (studentId) => {
      if (!studentId || !isMounted.current) return null;

      try {
        console.log(`Fetching tutors for student ID: ${studentId}`);

        // Use direct fetch with cache control
        const cacheBuster = isUpdating.current ? `?_=${Date.now()}` : "";
        const response = await regularFetch(
          `http://localhost:8080/api/students/${studentId}/tutors-with-confirmed-bookings${cacheBuster}`
        );

        if (!isMounted.current) return null; // Exit if component unmounted

        console.log("API Response for student's tutors:", response);

        if (Array.isArray(response) && response.length > 0) {
          const tutor = response[0]; // Take the first tutor for simplicity
          const tutorName = `${tutor.firstName} ${tutor.lastName}`.trim();

          console.log(
            `Found tutor: ${tutorName} (ID: ${tutor.id}) for student ${studentId}`
          );

          // Update student data to include this tutor
          if (studentsDataRef.current[selectedStudent]) {
            studentsDataRef.current[selectedStudent].tutor = tutorName;
          }

          // Only update if different from current value
          if (studentData.tutor !== tutorName) {
            dispatch({
              type: "UPDATE_STUDENT_DATA",
              payload: { tutor: tutorName },
            });
          }

          // Only update if different from current state
          if (selectedTutor !== tutorName) {
            setSelectedTutor(tutorName);
            localStorage.setItem("selectedTutor", tutorName);
          }

          setLastDataUpdate(Date.now());
          return tutorName;
        } else {
          console.log("No confirmed tutors found for this student");

          // Clear tutor relationship only if there was a tutor before
          if (studentData.tutor) {
            dispatch({
              type: "CLEAR_TUTOR_RELATIONSHIP",
            });
          }

          // Update UI only if different from current state
          // if (selectedTutor) {
          //   setSelectedTutor("");
          //   localStorage.removeItem("selectedTutor");
          // }

          // Fallback: Try to get any tutor the student has booked with
          try {
            const bookings = await regularFetch(
              `http://localhost:8080/api/bookings/student/${studentId}`
            );
            if (Array.isArray(bookings) && bookings.length > 0) {
              // Find any booking with a tutor
              const booking = bookings.find((b) => b.tutorId);
              if (booking && booking.tutorId) {
                // Get tutor details
                const tutorName = await fetchTutorDetails(booking.tutorId);
                if (tutorName) {
                  return tutorName;
                }
              }
            }
          } catch (error) {
            console.log("No bookings found either");
          }

          return "";
        }
      } catch (error) {
        console.error("Error fetching tutors for student:", error);
        // Don't clear existing tutor data on error
        // return selectedTutor || "";
      }
    },
    [
      regularFetch,
      selectedStudent,
      selectedTutor,
      fetchTutorDetails,
      studentData.tutor,
      dispatch,
    ]
  );

  // Verify booking status for the student using the new endpoint - optimized
  const verifyBookingStatus = useCallback(async () => {
    if (!currentStudentId || !isMounted.current) return false;

    try {
      console.log("Verifying current booking status");

      // Check if the student has any confirmed bookings using the new endpoint
      const response = await regularFetch(
        `http://localhost:8080/api/bookings/student/${currentStudentId}/confirmed`
      );

      if (!isMounted.current) return false; // Exit if component unmounted

      if (!Array.isArray(response) || response.length === 0) {
        // No confirmed bookings found
        console.log("No confirmed bookings found");

        // Only clear tutor if there was one
        if (studentData.tutor) {
          dispatch({
            type: "CLEAR_TUTOR_RELATIONSHIP",
          });
        }

        // if (selectedTutor) {
        //   setSelectedTutor("");
        //   localStorage.removeItem("selectedTutor");
        // }

        return false;
      } else {
        // We found confirmed bookings
        console.log(`Found ${response.length} confirmed bookings for student`);

        // Find the tutor from the first confirmed booking
        const booking = response[0];
        if (booking && booking.tutorId) {
          // Get tutor details but don't update UI directly
          const tutorName = await fetchTutorDetails(booking.tutorId);
          if (tutorName) {
            // Only update if different
            if (selectedTutor !== tutorName) {
              setSelectedTutor(tutorName);
              localStorage.setItem("selectedTutor", tutorName);
            }
            return true;
          }
        }
        return true;
      }
    } catch (error) {
      console.error("Error verifying booking status:", error);
      return false;
    }
  }, [
    currentStudentId,
    regularFetch,
    fetchTutorDetails,
    selectedTutor,
    studentData.tutor,
  ]);

  // Fetch goals and needs for a module - memoized and optimized
  const fetchGoalsNeeds = useCallback(
    async (moduleName) => {
      if (!moduleName || !isMounted.current) return { goals: [], needs: [] };

      try {
        // URL encode the module name to handle spaces
        const encodedModule = encodeURIComponent(moduleName);

        // Make the request with direct fetch
        const data = await regularFetch(
          `http://localhost:8080/api/module-goals-needs/by-module-name/${encodedModule}`
        );

        if (!isMounted.current) return { goals: [], needs: [] }; // Exit if component unmounted

        // Extract goals and needs from response
        return {
          goals: data?.goals || [],
          needs: data?.needs || [],
        };
      } catch (error) {
        console.error("Error fetching goals and needs:", error);
        return { goals: [], needs: [] };
      }
    },
    [regularFetch]
  );

  // Stabilize chart updates to prevent flickering
  const updateChartData = useCallback(
    (labels, data) => {
      // Don't update if component not mounted
      if (!isMounted.current) return;

      // Prevent updates that are too frequent (less than 300ms apart)
      const now = Date.now();
      if (now - lastChartUpdate.current < 300) {
        console.log("Skipping chart update - too soon after last update");
        return;
      }

      lastChartUpdate.current = now;
      chartRenderCount.current++;
      console.log(`Updating chart data (render #${chartRenderCount.current})`);

      // Create stable references by creating new arrays
      const stableLabels = [...labels];
      const stableData = [...data];

      // Only update if there's a meaningful change to avoid re-renders
      const labelsChanged =
        JSON.stringify(stableLabels) !== JSON.stringify(needsChartLabels);
      const dataChanged =
        JSON.stringify(stableData) !== JSON.stringify(needsChartData);

      if (labelsChanged || dataChanged) {
        dispatch({
          type: "SET_CHART_DATA",
          payload: {
            labels: stableLabels,
            data: stableData,
          },
        });
      }
    },
    [needsChartLabels, needsChartData]
  );

  // Enhanced triggerDataRefresh function with batched updates and optimized behavior
  const triggerDataRefresh = useCallback(() => {
    if (isUpdating.current || !isMounted.current) return;

    // Don't refresh if last update was less than 5 seconds ago
    const now = Date.now();
    if (now - lastDataUpdate < 5000) {
      console.log("Skipping data refresh - too soon after last update");
      return;
    }

    isUpdating.current = true;
    console.log("Triggering manual data refresh");

    // Record update time
    setLastDataUpdate(now);

    // For students: Set a detailed notification in localStorage that tutors can detect
    if (userRole === "student" && currentStudentId) {
      // Create a more detailed update message with the specific student data
      const updateData = {
        timestamp: now,
        studentId: currentStudentId,
        studentName: localStorage.getItem("userName") || selectedStudent || "",
        changes: {
          modules: selectedModules,
          goals: selectedGoals,
          needs: selectedNeeds,
        },
      };

      // Store as JSON string to preserve structure
      localStorage.setItem("studentDataUpdated", JSON.stringify(updateData));
      console.log("Set studentDataUpdated in localStorage:", updateData);

      // Manually trigger storage event to notify other windows/tabs
      try {
        // Create a storage event to trigger the listener in tutor view
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "studentDataUpdated",
            newValue: localStorage.getItem("studentDataUpdated"),
            storageArea: localStorage,
          })
        );
        console.log("Dispatched storage event for tutor notification");
      } catch (e) {
        console.log("Could not dispatch storage event directly:", e);
      }
    }

    // Create stable copies of arrays to prevent unnecessary re-renders
    const batchedUpdates = {};
    let hasUpdates = false;

    // Only include properties that actually need to be updated
    if (selectedModules && selectedModules.length > 0) {
      batchedUpdates.selectedModules = [...selectedModules];
      hasUpdates = true;
    }

    if (needsChartLabels && needsChartLabels.length > 0) {
      batchedUpdates.needsChartLabels = [...needsChartLabels];
      hasUpdates = true;
    }

    if (needsChartData && needsChartData.length > 0) {
      batchedUpdates.needsChartData = [...needsChartData];
      hasUpdates = true;
    }

    // Force bypass cache for these API calls to get fresh data
    const options = { bypassCache: true };

    // Use direct API calls with a timestamp to prevent caching

    Promise.all([
      userRole === "tutor" && currentTutorId
        ? fetchConfirmedStudents(currentTutorId)
        : Promise.resolve([]),

      (userRole === "tutor" && selectedStudent && currentStudentId) ||
      (userRole === "student" && currentStudentId)
        ? regularFetch(
            `http://localhost:8080/api/student-modules/student/${currentStudentId}?_=${now}`,
            options
          )
        : Promise.resolve([]),

      userRole === "student" && currentStudentId
        ? fetchTutorForStudent(currentStudentId)
        : Promise.resolve(""),
    ])
      .then(([students, moduleData, tutorName]) => {
        if (!isMounted.current) return;

        // Process student modules if data was returned
        if (Array.isArray(moduleData) && moduleData.length > 0) {
          setSavedModules(moduleData);
          const moduleNames = moduleData
            .map((sm) => sm.module?.name)
            .filter(Boolean);

          // Only update if the modules have actually changed
          if (JSON.stringify(moduleNames) !== JSON.stringify(selectedModules)) {
            console.log("Updated modules from refresh:", moduleNames);
            batchedUpdates.selectedModules = moduleNames;
            hasUpdates = true;
          }
        }

        // Update tutor name if changed and returned
        if (tutorName && tutorName !== selectedTutor) {
          setSelectedTutor(tutorName);
          localStorage.setItem("selectedTutor", tutorName);

          // Also update in student data
          if (!batchedUpdates.studentData) {
            batchedUpdates.studentData = { ...studentData };
          }
          batchedUpdates.studentData.tutor = tutorName;
          hasUpdates = true;
        }

        // Apply all batched updates at once - but only if we have actual changes
        if (hasUpdates) {
          console.log("Applying batched updates:", batchedUpdates);
          dispatch({
            type: "BATCH_UPDATE",
            payload: batchedUpdates,
          });
        }

        isUpdating.current = false;
      })
      .catch((error) => {
        console.error("Error during data refresh:", error);
        isUpdating.current = false;
      });
  }, [
    userRole,
    currentTutorId,
    currentStudentId,
    selectedStudent,
    regularFetch,
    fetchConfirmedStudents,
    fetchTutorForStudent,
    selectedTutor,
    selectedModules,
    selectedGoals,
    selectedNeeds,
    needsChartLabels,
    needsChartData,
    studentData,
    lastDataUpdate,
  ]);

  // Initialize component on first load - combines several init effects with improved sequence
  useEffect(() => {
    // Set mounted flag
    isMounted.current = true;

    // Get stored role and IDs
    const storedRole = localStorage.getItem("userRole") || "student";
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName") || "";

    console.log(
      `Initializing with role: ${storedRole}, userID: ${userId}, userName: ${userName}`
    );

    // Set initial states without causing cascading updates
    setUserRole(storedRole);

    // Initialize default data for the appropriate role
    if (storedRole === "tutor") {
      // Initialize default empty student data for tutors
      const defaultStudentData = {
        name: "",
        tutor: userName || "",
        progress: [0, 0],
        grades: [0, 0, 0],
        letterGrades: {},
        gradesSubmitted: false,
        modules: [33, 33, 34],
        needs: [25, 25, 25, 25],
        tracker: [0, 0, 0],
        goalSelections: [],
        needSelections: [],
        selectionSubmitted: false,
        moduleDetails: [
          {
            name: "Module 1",
            progress: 0,
            description: "Introduction to the Subject",
          },
          { name: "Module 2", progress: 0, description: "Core Concepts" },
          { name: "Module 3", progress: 0, description: "Advanced Topics" },
        ],
      };

      dispatch({
        type: "UPDATE_STUDENT_DATA",
        payload: defaultStudentData,
      });
    } else if (storedRole === "student") {
      // For students, set their own name
      setSelectedStudent(userName || "");

      // Initialize default student data with the student's name
      dispatch({
        type: "UPDATE_STUDENT_DATA",
        payload: {
          name: userName || "",
        },
      });
    }

    let isActive = true; // Local flag to track if effect is still active

    // Fetch modules first to ensure they're available
    setIsLoading(true);

    // Sequence the data loading to reduce race conditions
    const initializeData = async () => {
      try {
        // 1. First load modules - use a cache buster to ensure fresh data on initial load
        const moduleData = await regularFetch(
          `http://localhost:8080/api/modules?_=${Date.now()}`
        );

        if (!isActive || !isMounted.current) return;

        if (Array.isArray(moduleData) && moduleData.length > 0) {
          console.log(`Successfully loaded ${moduleData.length} modules`);

          // Store full module objects with IDs
          setModulesWithIds(moduleData);

          // Extract module names for the dropdown
          const moduleNames = moduleData.map((module) => module.name);
          setModulesList(moduleNames);
          setModulesError(null);

          // 2. Load role-specific data in sequence
          if (storedRole === "tutor" && userId) {
            // For tutor role, get tutor details
            const tutorName = await fetchTutorDetails(userId);

            if (!isActive || !isMounted.current) return;
            if (tutorName) {
              // Set tutor name after we have it
              setSelectedTutor(tutorName);
              // localStorage.setItem("selectedTutor", tutorName);

              // Get tutor's students and wait for the data to be loaded
              const students = await fetchConfirmedStudents(userId);

              // Only proceed if we have students
              if (students && students.length > 0) {
                // Set the first student as selected if none is selected
                if (!selectedStudent) {
                  setSelectedStudent(students[0]);
                  localStorage.setItem("selectedStudent", students[0]);
                  // localStorage.setItem("selectedStudentId", students[0].id);
                }
              }
            }

            try {
              // For student role, get student modules
              console.log("tutortutorole");
              const studentId = localStorage.getItem("selectedStudentId");

              const studentModuleData = await regularFetch(
                `http://localhost:8080/api/student-modules/student/${studentId}`
              );

              if (!isActive || !isMounted.current) return;

              if (Array.isArray(studentModuleData)) {
                console.log(
                  `Loaded ${studentModuleData.length} modules for student ${studentId}`
                );
                setSavedModules(studentModuleData);

                console.log("StudentModuleData", studentModuleData);
                console.log("savedModules", savedModules);
                // Extract module names from the response
                const moduleNames = studentModuleData
                  .map((sm) => {
                    const module = sm.module;
                    return module ? module.name : null;
                  })
                  .filter(Boolean);

                // Only update if we actually got modules
                if (moduleNames.length > 0) {
                  console.log(
                    `Setting ${moduleNames.length} selected modules:`,
                    moduleNames
                  );
                  dispatch({
                    type: "SET_SELECTED_MODULES",
                    payload: moduleNames,
                  });
                }
              }

              // Check booking status and get tutor
              await verifyBookingStatus();
            } catch (studentError) {
              console.error(
                "Error loading student-specific data:",
                studentError
              );
            }
          } else if (storedRole === "student" && userId) {
            try {
              // For student role, get student modules
              const studentModuleData = await regularFetch(
                `http://localhost:8080/api/student-modules/student/${userId}`
              );

              if (!isActive || !isMounted.current) return;

              if (Array.isArray(studentModuleData)) {
                console.log(
                  `Loaded ${studentModuleData.length} modules for student ${userId}`
                );
                setSavedModules(studentModuleData);

                // Extract module names from the response
                const moduleNames = studentModuleData
                  .map((sm) => {
                    const module = sm.module;
                    return module ? module.name : null;
                  })
                  .filter(Boolean);

                // Only update if we actually got modules
                if (moduleNames.length > 0) {
                  console.log(
                    `Setting ${moduleNames.length} selected modules:`,
                    moduleNames
                  );
                  dispatch({
                    type: "SET_SELECTED_MODULES",
                    payload: moduleNames,
                  });
                }
              }

              // Check booking status and get tutor
              await verifyBookingStatus();
            } catch (studentError) {
              console.error(
                "Error loading student-specific data:",
                studentError
              );
            }
          }
        } else {
          // Handle invalid module data
          console.error("Received invalid module data format or empty array");
          setModulesError("Received invalid data format from server");
          setModulesList([
            "Advanced Clinical Practice",
            "Aerospace Engineering",
            "Anthropology",
            "Art Psychotherapy",
            "Arts and Health",
            "Biomedical Sciences",
            "Business School",
            "Chemical Engineering",
            "Civil Engineering",
          ]);
        }
      } catch (error) {
        console.error("Error during initialization:", error);

        // Fallback to hard-coded modules
        setModulesError("Failed to load modules from server");
        setModulesList([
          "Advanced Clinical Practice",
          "Aerospace Engineering",
          "Anthropology",
          "Art Psychotherapy",
          "Arts and Health",
          "Biomedical Sciences",
          "Business School",
          "Chemical Engineering",
          "Civil Engineering",
        ]);
      } finally {
        if (isActive && isMounted.current) {
          setIsModulesLoading(false);
          setIsLoading(false);
          setIsPageInitialized(true);
          setIsDataLoaded(true);
          setLastDataUpdate(Date.now());
        }
      }
    };

    initializeData();

    // Cleanup function
    return () => {
      isActive = false;
      isMounted.current = false;

      // Cancel any pending requests
      Object.values(apiControllers.current).forEach((controller) => {
        controller.abort();
      });
    };
  }, [
    regularFetch,
    fetchTutorDetails,
    fetchConfirmedStudents,
    verifyBookingStatus,
    selectedStudent, // Add selectedStudent to dependencies
  ]);

  // Enhanced effect to listen for student data updates (tutor view)
  useEffect(() => {
    if (userRole !== "tutor" || !isMounted.current) return;

    const handleStorageChange = (e) => {
      if (e.key === "studentDataUpdated" && !isUpdating.current) {
        try {
          console.log("Student data updated, detected change:", e.newValue);
          const updateData = JSON.parse(e.newValue || "{}");

          // Only refresh if we have meaningful data
          if (updateData && updateData.studentName) {
            console.log(`Data update from student: ${updateData.studentName}`);

            // If this is the currently selected student, refresh their data
            if (selectedStudent === updateData.studentName) {
              console.log("Refreshing data for currently selected student");

              // Prevent simultaneous updates
              if (isUpdating.current) return;
              isUpdating.current = true;

              // Show notification to tutor
              setTutorNotification(
                `${updateData.studentName} has updated their learning data.`
              );
              setShowTutorNotification(true);

              // Hide notification after 5 seconds
              setTimeout(() => {
                if (isMounted.current) {
                  setShowTutorNotification(false);
                }
              }, 5000);

              // Batch all updates to reduce re-rendering
              let batchedUpdates = {};

              // Refresh student modules
              regularFetch(
                `http://localhost:8080/api/student-modules/student/${updateData.studentId}`
              )
                .then((data) => {
                  if (!isMounted.current) return;

                  if (Array.isArray(data)) {
                    setSavedModules(data);
                    const moduleNames = data
                      .map((sm) => sm.module?.name)
                      .filter(Boolean);

                    // Update modules
                    batchedUpdates.selectedModules = moduleNames;

                    // Update the chart data if there are goals/needs in the update
                    if (
                      updateData.changes &&
                      (updateData.changes.goals || updateData.changes.needs)
                    ) {
                      const goals = updateData.changes.goals || [];
                      const needs = updateData.changes.needs || [];

                      if (goals.length > 0 || needs.length > 0) {
                        const transformedGoals = transformSelections(goals);
                        const transformedNeeds = transformSelections(needs);
                        const newLabels = [
                          ...transformedGoals,
                          ...transformedNeeds,
                        ];

                        // Use stable array references
                        batchedUpdates.needsChartLabels = [...newLabels];
                        batchedUpdates.needsChartData = new Array(
                          newLabels.length
                        ).fill(100 / newLabels.length);

                        // Update student data with the new selections
                        batchedUpdates.studentData = {
                          ...studentData,
                          goalSelections: transformedGoals,
                          needSelections: transformedNeeds,
                          selectionSubmitted: true,
                        };

                        // Update goalsNeedsUpdate for child components
                        setGoalsNeedsUpdate({
                          goals: transformedGoals,
                          needs: transformedNeeds,
                          hasData: true,
                        });
                      }
                    }

                    // Apply all updates at once
                    dispatch({
                      type: "BATCH_UPDATE",
                      payload: batchedUpdates,
                    });
                  }

                  isUpdating.current = false;
                })
                .catch((err) => {
                  console.error(
                    "Error refreshing student data after update:",
                    err
                  );
                  isUpdating.current = false;
                });
            } else {
              // Even if it's not the current student, refresh the list to get latest changes
              // but only if we're not already updating
              if (!isUpdating.current) {
                fetchConfirmedStudents(currentTutorId);
              }
            }
          }
        } catch (err) {
          console.error("Error processing storage event:", err);
          isUpdating.current = false;
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    // Also check for updates on component mount
    try {
      const storedUpdateData = localStorage.getItem("studentDataUpdated");
      if (storedUpdateData) {
        handleStorageChange({
          key: "studentDataUpdated",
          newValue: storedUpdateData,
        });
      }
    } catch (err) {
      console.error("Error checking for stored updates:", err);
    }

    return () => window.removeEventListener("storage", handleStorageChange);
  }, [
    userRole,
    currentTutorId,
    selectedStudent,
    fetchConfirmedStudents,
    regularFetch,
    transformSelections,
    studentData,
  ]);

  // Module selection handler - Optimized to prevent state thrashing
  const handleModuleSelection = useCallback(
    (modules) => {
      if (!isMounted.current) return;

      console.log("Module selection changed:", modules);

      // Don't allow module state to become null or undefined
      if (!modules) modules = [];

      // Handle both array input and single module input
      let updatedModules;
      if (Array.isArray(modules)) {
        updatedModules = [...modules];
      } else if (typeof modules === "string") {
        // If we received a single module name, toggle it
        if (selectedModules.includes(modules)) {
          updatedModules = selectedModules.filter((m) => m !== modules);
        } else {
          updatedModules = [...selectedModules, modules];
        }
      } else {
        updatedModules = [...selectedModules]; // Default to current selection
      }

      // Only update if the selection has actually changed
      if (JSON.stringify(updatedModules) !== JSON.stringify(selectedModules)) {
        console.log("Updating modules to:", updatedModules);

        // Update the modules in a safe way by dispatching a proper action
        dispatch({
          type: "SET_SELECTED_MODULES",
          payload: updatedModules, // Create a new array to ensure clean state update
        });

        // Also update the student data reference to maintain consistency
        if (selectedStudent && studentsDataRef.current[selectedStudent]) {
          studentsDataRef.current[selectedStudent].selectedModules = [
            ...updatedModules,
          ];
        }
      } else {
        console.log("Module selection unchanged, skipping update");
      }
    },
    [selectedStudent, selectedModules]
  );

  // Update goals and needs when they change - with debounce to prevent rapid updates
  const updateGoalsAndNeedsDebounced = useMemo(
    () =>
      debounce(
        (
          selectedStudent,
          selectedGoals,
          selectedNeeds,
          transformSelections
        ) => {
          if (!isMounted.current) return;

          // Only proceed if we have valid goals/needs and a selected student
          if (
            !selectedStudent ||
            !Array.isArray(selectedGoals) ||
            !Array.isArray(selectedNeeds) ||
            (selectedGoals.length === 0 && selectedNeeds.length === 0)
          ) {
            return;
          }

          // Transform for display
          const transformedGoals = transformSelections(selectedGoals);
          const transformedNeeds = transformSelections(selectedNeeds);

          // Skip if nothing to update
          if (transformedGoals.length === 0 && transformedNeeds.length === 0) {
            return;
          }

          // Update chart data with stable references
          const newLabels = [...transformedGoals, ...transformedNeeds];

          // Create fresh arrays for chart data to avoid reference issues
          const stableLabels = [...newLabels];
          const stableData = Array(newLabels.length).fill(
            100 / newLabels.length
          );

          // Batch state updates
          const batchedUpdates = {
            needsChartLabels: stableLabels,
            needsChartData: stableData,
            studentData: {
              ...studentData,
              goalSelections: transformedGoals,
              needSelections: transformedNeeds,
              selectionSubmitted: true,
            },
          };

          // Update goalsNeedsUpdate state to pass to StudentNeeds component
          setGoalsNeedsUpdate({
            goals: transformedGoals,
            needs: transformedNeeds,
            hasData: true,
          });

          // Update the reference without triggering a re-render cascade
          if (studentsDataRef.current[selectedStudent]) {
            studentsDataRef.current[selectedStudent] = {
              ...studentsDataRef.current[selectedStudent],
              goalSelections: transformedGoals,
              needSelections: transformedNeeds,
              selectionSubmitted: true,
            };
          }

          // Update all state in a single dispatch
          dispatch({
            type: "BATCH_UPDATE",
            payload: batchedUpdates,
          });
        },
        300
      ),
    [studentData]
  );

  // Effect to handle goals/needs changes - with checks to prevent infinite loops
  useEffect(() => {
    if (isMounted.current && selectedStudent && isPageInitialized) {
      // Add check to prevent unnecessary updates
      const goalsChanged =
        JSON.stringify(
          studentsDataRef.current[selectedStudent]?.goalSelections
        ) !== JSON.stringify(selectedGoals);
      const needsChanged =
        JSON.stringify(
          studentsDataRef.current[selectedStudent]?.needSelections
        ) !== JSON.stringify(selectedNeeds);

      if (goalsChanged || needsChanged) {
        updateGoalsAndNeedsDebounced(
          selectedStudent,
          selectedGoals,
          selectedNeeds,
          transformSelections
        );
      }
    }
  }, [
    selectedStudent,
    selectedGoals,
    selectedNeeds,
    transformSelections,
    updateGoalsAndNeedsDebounced,
    isPageInitialized,
  ]);

  // Save selected student when it changes - optimized to prevent repeated updates
  useEffect(() => {
    if (!selectedStudent || !isMounted.current) return;

    // Save to localStorage
    localStorage.setItem("selectedStudent", selectedStudent);

    // here

    // localStorage.setItem("selectedStudentId", selectedStudent.id);
    // Guard against unnecessary updates
    if (isUpdating.current) return;
    isUpdating.current = true;

    // Get the student data
    if (studentsDataRef.current[selectedStudent]) {
      const currentStudentData = studentsDataRef.current[selectedStudent];

      // Prepare batched updates with stable array references
      const batchedUpdates = {
        studentData: { ...studentData, ...currentStudentData },
        selectedGoals: currentStudentData.goalSelections
          ? [...currentStudentData.goalSelections]
          : [],
        selectedNeeds: currentStudentData.needSelections
          ? [...currentStudentData.needSelections]
          : [],
      };

      // Update chart data
      if (currentStudentData.selectionSubmitted) {
        const newLabels = [
          ...(currentStudentData.goalSelections || []),
          ...(currentStudentData.needSelections || []),
        ];

        if (newLabels.length > 0) {
          batchedUpdates.needsChartLabels = [...newLabels];
          batchedUpdates.needsChartData = Array(newLabels.length).fill(
            100 / newLabels.length
          );
        } else {
          batchedUpdates.needsChartLabels = [
            "Algorithms",
            "Usability",
            "Development",
            "Other",
          ];
          batchedUpdates.needsChartData = currentStudentData.needs
            ? [...currentStudentData.needs]
            : [25, 25, 25, 25];
        }
      } else {
        batchedUpdates.needsChartLabels = [
          "Algorithms",
          "Usability",
          "Development",
          "Other",
        ];
        batchedUpdates.needsChartData = currentStudentData.needs
          ? [...currentStudentData.needs]
          : [25, 25, 25, 25];
      }

      // Apply all updates in one batch
      // dispatch({
      //   type: "BATCH_UPDATE",
      //   payload: batchedUpdates,
      // });

      // Update module grades
      if (currentStudentData.letterGrades) {
        // Create new object to prevent reference issues
        const newModuleGrades = {};

        // Initialize with defaults
        newModuleGrades["Module 1"] =
          currentStudentData.letterGrades["Module 1"] || "";
        newModuleGrades["Module 2"] =
          currentStudentData.letterGrades["Module 2"] || "";
        newModuleGrades["Module 3"] =
          currentStudentData.letterGrades["Module 3"] || "";

        setModuleGrades(newModuleGrades);
      } else {
        // Reset to empty grades
        setModuleGrades({
          "Module 1": "",
          "Module 2": "",
          "Module 3": "",
        });
      }
    } else {
      // Initialize empty student data if none exists
      const emptyStudentData = {
        name: selectedStudent,
        tutor: selectedTutor,
        progress: [50, 50],
        grades: [0, 0, 0],
        letterGrades: {},
        gradesSubmitted: false,
        modules: [33, 33, 34],
        needs: [25, 25, 25, 25],
        tracker: [0, 0, 0],
        goalSelections: [],
        needSelections: [],
        selectionSubmitted: false,
        moduleDetails: [
          {
            name: "Module 1",
            progress: 0,
            description: "Introduction to the Subject",
          },
          { name: "Module 2", progress: 0, description: "Core Concepts" },
          { name: "Module 3", progress: 0, description: "Advanced Topics" },
        ],
      };

      studentsDataRef.current[selectedStudent] = emptyStudentData;

      // Update state with empty data
      dispatch({
        type: "BATCH_UPDATE",
        payload: {
          studentData: emptyStudentData,
          selectedGoals: [],
          selectedNeeds: [],
          needsChartLabels: ["Algorithms", "Usability", "Development", "Other"],
          needsChartData: [25, 25, 25, 25],
        },
      });
    }

    isUpdating.current = false;
  }, [selectedStudent, selectedTutor, studentData]);

  // Submit modules selection to the backend - optimized for reliability
  const handleModuleSubmit = useCallback(async () => {
    if (!currentStudentId) {
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }

    if (selectedModules.length < 1) {
      showTemporaryMessage("Please select at least 1 module.");
      return false;
    }

    if (isUpdating.current) {
      showTemporaryMessage(
        "Please wait, a previous update is still in progress."
      );
      return false;
    }

    isUpdating.current = true;
    setIsLoading(true);

    // Track successes and failures
    let successCount = 0;
    let failureCount = 0;

    try {
      // Process each selected module
      const savePromises = selectedModules.map(async (moduleName) => {
        // Find the module ID based on the name
        const module = modulesWithIds.find((m) => m.name === moduleName);

        if (!module) {
          return { success: false, error: `Module not found: ${moduleName}` };
        }

        // Check if this module is already saved for this student
        const isAlreadySaved = savedModules.some(
          (sm) =>
            sm.studentId === currentStudentId && sm.module?.id === module.id
        );

        if (isAlreadySaved) {
          return {
            success: true,
            message: `Module ${moduleName} already saved`,
          };
        }

        try {
          // Prepare request body
          const requestBody = {
            studentId: currentStudentId,
            module: module,
            progress: 0,
          };

          // Send request directly without debouncing
          await regularFetch(
            `http://localhost:8080/api/student-modules/student/${currentStudentId}`,
            {
              method: "POST",
              body: JSON.stringify(requestBody),
            }
          );

          return { success: true, message: `Saved module ${moduleName}` };
        } catch (error) {
          return {
            success: false,
            error: `Error saving module ${moduleName}: ${error.message}`,
          };
        }
      });

      // Process all save operations in parallel
      const results = await Promise.all(savePromises);

      if (!isMounted.current) return false;

      // Count successes and failures
      successCount = results.filter((r) => r.success).length;
      failureCount = results.filter((r) => !r.success).length;

      // Update the ref data
      if (studentsDataRef.current[selectedStudent]) {
        studentsDataRef.current[selectedStudent].selectedModules = [
          ...selectedModules,
        ];
      }

      // Update saved modules
      const updatedModules = await regularFetch(
        `http://localhost:8080/api/student-modules/student/${currentStudentId}`
      );

      if (!isMounted.current) return false;

      if (Array.isArray(updatedModules)) {
        setSavedModules(updatedModules);
      }

      // Trigger data refresh to ensure both sides are updated
      triggerDataRefresh();

      // Display results
      if (failureCount === 0) {
        showTemporaryMessage(`All ${successCount} modules saved successfully!`);
        return true;
      } else {
        showTemporaryMessage(
          `Saved ${successCount} modules, ${failureCount} failed.`
        );
        return successCount > 0;
      }
    } catch (err) {
      console.error("Module save error:", err);
      if (isMounted.current) {
        showTemporaryMessage(
          "Error saving modules. Check console for details."
        );
      }
      return false;
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
      isUpdating.current = false;
    }
  }, [
    currentStudentId,
    selectedModules,
    modulesWithIds,
    savedModules,
    regularFetch,
    selectedStudent,
    showTemporaryMessage,
    triggerDataRefresh,
  ]);

  // Delete a student's module - optimized for reliability
  const handleDeleteModule = useCallback(
    async (savedModuleId) => {
      if (!currentStudentId) {
        showTemporaryMessage("Error: Student ID not found.");
        return false;
      }

      if (isUpdating.current) {
        showTemporaryMessage(
          "Please wait, a previous update is still in progress."
        );
        return false;
      }

      isUpdating.current = true;
      setIsLoading(true);

      try {
        // More detailed logging
        console.log(
          `Attempting to delete module ID: ${savedModuleId} for student ID: ${currentStudentId}`
        );

        // Use direct fetch instead of debounced
        const response = await fetch(
          `http://localhost:8080/api/student-modules/${savedModuleId}`,
          {
            method: "DELETE",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
          }
        );

        if (!isMounted.current) return false;

        // Check response status
        if (!response.ok) {
          let errorMessage = `Failed with status: ${response.status}`;

          try {
            // Try to extract detailed error message
            const errorText = await response.text();
            console.error(`API Error (${response.status}):`, errorText);
            errorMessage = errorText || errorMessage;
          } catch (textErr) {
            console.error("Couldn't read error response", textErr);
          }

          throw new Error(`Failed to delete module: ${errorMessage}`);
        }

        console.log(`Successfully deleted module ID: ${savedModuleId}`);

        // Update saved modules list - keep a copy of old modules in case operation fails
        const oldSavedModules = [...savedModules];
        setSavedModules((prev) =>
          prev.filter((module) => module.id !== savedModuleId)
        );

        showTemporaryMessage("Module deleted successfully!");

        // Refresh saved modules
        const data = await regularFetch(
          `http://localhost:8080/api/student-modules/student/${currentStudentId}`
        );

        if (!isMounted.current) return false;

        if (Array.isArray(data)) {
          setSavedModules(data);

          // Update selected modules based on what's still saved
          const moduleNames = data.map((sm) => sm.module?.name).filter(Boolean);

          // Only update if we have something to update with
          if (
            moduleNames.length > 0 ||
            savedModules.length !== oldSavedModules.length
          ) {
            handleModuleSelection(moduleNames);
          }

          // Update ref data
          if (studentsDataRef.current[selectedStudent]) {
            studentsDataRef.current[selectedStudent].selectedModules =
              moduleNames;
          }
        }

        // Trigger data refresh to ensure both sides are updated
        triggerDataRefresh();

        return true;
      } catch (error) {
        console.error("Delete module error:", error);
        if (isMounted.current) {
          showTemporaryMessage(`Error deleting module: ${error.message}`);
        }
        return false;
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
        }
        isUpdating.current = false;
      }
    },
    [
      currentStudentId,
      regularFetch,
      selectedStudent,
      showTemporaryMessage,
      triggerDataRefresh,
      savedModules,
      handleModuleSelection,
    ]
  );

  // Delete all modules for a student - optimized for reliability
  const handleDeleteAllModules = useCallback(async () => {
    if (!currentStudentId) {
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }

    if (savedModules.length === 0) {
      showTemporaryMessage("No modules to delete.");
      return false;
    }

    if (isUpdating.current) {
      showTemporaryMessage(
        "Please wait, a previous update is still in progress."
      );
      return false;
    }

    isUpdating.current = true;
    setIsLoading(true);

    try {
      console.log(
        `Attempting to delete all modules for student ID: ${currentStudentId}`
      );

      // Create a promise for each delete operation with better error handling
      const deleteResults = await Promise.allSettled(
        savedModules.map(async (module) => {
          try {
            // Use direct fetch rather than debounced
            const response = await fetch(
              `http://localhost:8080/api/student-modules/${module.id}`,
              {
                method: "DELETE",
                headers: {
                  Accept: "application/json",
                  "Content-Type": "application/json",
                },
              }
            );

            if (!response.ok) {
              const errorText = await response.text();
              console.error(
                `Failed to delete module ${module.id}: ${response.status} - ${errorText}`
              );
              return { success: false, moduleId: module.id, error: errorText };
            }

            return { success: true, moduleId: module.id };
          } catch (err) {
            console.error(`Error deleting module ${module.id}:`, err);
            return { success: false, moduleId: module.id, error: err.message };
          }
        })
      );

      if (!isMounted.current) return false;

      // Count successes and failures
      const successes = deleteResults.filter(
        (result) => result.status === "fulfilled" && result.value.success
      ).length;

      const failures = deleteResults.length - successes;

      console.log(
        `Delete results: ${successes} successful, ${failures} failed`
      );

      if (failures === 0) {
        // All deletions were successful
        // Update UI in a safe way
        setSavedModules([]);
        handleModuleSelection([]);

        // Update ref data
        if (studentsDataRef.current[selectedStudent]) {
          studentsDataRef.current[selectedStudent].selectedModules = [];
        }

        showTemporaryMessage(`All ${successes} modules deleted successfully.`);

        // Trigger data refresh to ensure both sides are updated
        triggerDataRefresh();

        return true;
      } else if (successes > 0) {
        // Partial success
        showTemporaryMessage(
          `Deleted ${successes} modules, but ${failures} failed. Check console for details.`
        );

        // Refresh the module list to show what remains
        const data = await regularFetch(
          `http://localhost:8080/api/student-modules/student/${currentStudentId}`
        );

        if (!isMounted.current) return false;

        if (Array.isArray(data)) {
          setSavedModules(data);
          const moduleNames = data.map((sm) => sm.module?.name).filter(Boolean);
          handleModuleSelection(moduleNames);

          if (studentsDataRef.current[selectedStudent]) {
            studentsDataRef.current[selectedStudent].selectedModules =
              moduleNames;
          }
        }

        // Trigger data refresh to ensure both sides are updated
        triggerDataRefresh();

        return successes > 0;
      } else {
        // Complete failure
        showTemporaryMessage(
          "Failed to delete any modules. Check console for details."
        );
        return false;
      }
    } catch (error) {
      console.error("Error in deleteAllModules:", error);
      if (isMounted.current) {
        showTemporaryMessage(`Error deleting modules: ${error.message}`);
      }
      return false;
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
      isUpdating.current = false;
    }
  }, [
    currentStudentId,
    savedModules,
    regularFetch,
    selectedStudent,
    showTemporaryMessage,
    triggerDataRefresh,
    handleModuleSelection,
  ]);

  // Submit grades - optimized for reliability
  const handleGradeSubmit = useCallback(async () => {
    if (!currentStudentId) {
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }

    // Use the selected modules if available, otherwise use default modules
    const modulesToSubmit =
      selectedModules.length > 0
        ? selectedModules
        : ["Module 1", "Module 2", "Module 3"];

    if (isUpdating.current) {
      showTemporaryMessage(
        "Please wait, a previous update is still in progress."
      );
      return false;
    }

    isUpdating.current = true;
    setIsLoading(true);

    try {
      // Process all grades in parallel
      const gradePromises = modulesToSubmit.map(async (moduleName) => {
        // Find the corresponding module ID
        const module = modulesWithIds.find((m) => m.name === moduleName);

        if (!module) {
          return { success: false, error: `Module not found: ${moduleName}` };
        }

        const letterGrade = moduleGrades[moduleName];

        if (!letterGrade) {
          return {
            success: false,
            error: `No grade submitted for ${moduleName}`,
          };
        }

        // Prepare request body
        const requestBody = {
          studentId: currentStudentId,
          moduleId: module.id,
          letterGrade: letterGrade,
        };

        try {
          // Send grade to backend with direct fetch
          await regularFetch("http://localhost:8080/api/grades", {
            method: "POST",
            body: JSON.stringify(requestBody),
          });

          return { success: true, message: `Saved grade for ${moduleName}` };
        } catch (error) {
          return {
            success: false,
            error: `Failed to submit grade for ${moduleName}: ${error.message}`,
          };
        }
      });

      // Wait for all grade submissions
      const results = await Promise.all(gradePromises);

      if (!isMounted.current) return false;

      const successCount = results.filter((r) => r.success).length;

      if (successCount > 0) {
        // Convert letter grades to numeric for the chart
        const numericGrades = modulesToSubmit.map((module) => {
          const letterGrade = moduleGrades[module];
          return letterGrade ? letterGradeToNumeric[letterGrade] : 0;
        });

        // Update the ref data
        if (studentsDataRef.current[selectedStudent]) {
          studentsDataRef.current[selectedStudent].letterGrades = {
            ...moduleGrades,
          };
          studentsDataRef.current[selectedStudent].gradesSubmitted = true;
          studentsDataRef.current[selectedStudent].grades = [...numericGrades];
        }

        // Update the current student data state in a batch
        dispatch({
          type: "UPDATE_STUDENT_DATA",
          payload: {
            letterGrades: { ...moduleGrades },
            gradesSubmitted: true,
            grades: [...numericGrades],
          },
        });

        setShowGradeModal(false);
        showTemporaryMessage("Grades have been successfully added.");

        // Trigger data refresh to ensure both sides are updated
        triggerDataRefresh();

        return true;
      } else {
        showTemporaryMessage("Failed to submit any grades. Please try again.");
        return false;
      }
    } catch (error) {
      console.error("Error submitting grades:", error);
      if (isMounted.current) {
        showTemporaryMessage("Failed to submit grades. Please try again.");
      }
      return false;
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
      isUpdating.current = false;
    }
  }, [
    currentStudentId,
    selectedModules,
    modulesWithIds,
    moduleGrades,
    regularFetch,
    selectedStudent,
    showTemporaryMessage,
    triggerDataRefresh,
  ]);

  // Handle goals and needs changes - optimized with batched updates
  const handleGoalsNeedsChange = useCallback(
    (data) => {
      // Check for valid data to prevent unnecessary updates
      if (!data || !isMounted.current) return;

      // Prevent rapid consecutive updates
      if (isUpdating.current) return;
      isUpdating.current = true;

      // Prepare batch updates
      const batchedUpdates = {
        selectedGoals: data.goals || [],
        selectedNeeds: data.needs || [],
        studentData: {
          ...studentData,
          goalSelections: data.goals || [],
          needSelections: data.needs || [],
          customComments: data.customComments || "",
          selectionSubmitted: data.hasData,
        },
      };

      // Update the ref data
      if (studentsDataRef.current[selectedStudent]) {
        studentsDataRef.current[selectedStudent] = {
          ...studentsDataRef.current[selectedStudent],
          goalSelections: data.goals || [],
          needSelections: data.needs || [],
          customComments: data.customComments || "",
          selectionSubmitted: data.hasData,
        };
      }

      // Update goalsNeedsUpdate state with the new data
      setGoalsNeedsUpdate({
        goals: data.goals || [],
        needs: data.needs || [],
        customComments: data.customComments || "",
        hasData: data.hasData,
      });

      // Update all state in a single dispatch
      dispatch({
        type: "BATCH_UPDATE",
        payload: batchedUpdates,
      });

      // Trigger data refresh to ensure both sides are updated
      triggerDataRefresh();

      isUpdating.current = false;
    },
    [selectedStudent, triggerDataRefresh, studentData]
  );

  // Add improved, optimized refresh mechanism for real-time updates
  useEffect(() => {
    // Only set up the refresh if we have an active session and page is initialized
    const hasActiveSession =
      userRole &&
      (userRole === "tutor" || userRole === "student") &&
      isMounted.current;
    if (!hasActiveSession || !isPageInitialized) return;

    console.log("Setting up periodic refresh mechanism");

    // Set up a more efficient polling mechanism
    let refreshCounter = 0;

    // Create an interval to refresh data periodically but with varying frequency
    const refreshInterval = setInterval(() => {
      // Don't refresh if loading is already in progress or component unmounted
      if (isUpdating.current || !isMounted.current) {
        console.log(
          "Skipping refresh as loading is in progress or component unmounted"
        );
        return;
      }

      // Don't refresh if the last update was too recent
      const now = Date.now();
      if (now - lastDataUpdate < 10000) {
        console.log("Skipping refresh - too soon after last update");
        return;
      }

      refreshCounter++;

      // Make full refreshes less frequent to reduce API load
      const isFullRefresh = refreshCounter % 5 === 0;
      console.log(
        `Performing ${
          isFullRefresh ? "full" : "light"
        } data refresh (count: ${refreshCounter})`
      );

      isUpdating.current = true;

      // For tutors, refresh their student list and selected student data
      if (userRole === "tutor" && currentTutorId) {
        if (isFullRefresh) {
          // Full refresh - check all data
          fetchConfirmedStudents(currentTutorId)
            .then(() => {
              setLastDataUpdate(Date.now());
              isUpdating.current = false;
            })
            .catch((err) => {
              console.error("Error during tutor refresh:", err);
              isUpdating.current = false;
            });
        } else {
          // Light refresh - just check if current student has updates
          if (selectedStudent && currentStudentId) {
            // Just refresh modules for the current student
            regularFetch(
              `http://localhost:8080/api/student-modules/student/${currentStudentId}?_=${now}`,
              { bypassCache: true }
            )
              .then((data) => {
                if (!isMounted.current) return;

                if (Array.isArray(data)) {
                  setSavedModules(data);
                  const moduleNames = data
                    .map((sm) => sm.module?.name)
                    .filter(Boolean);

                  // Only update if there are changes
                  if (
                    JSON.stringify(moduleNames) !==
                    JSON.stringify(selectedModules)
                  ) {
                    dispatch({
                      type: "SET_SELECTED_MODULES",
                      payload: moduleNames,
                    });
                  }
                }
                setLastDataUpdate(Date.now());
                isUpdating.current = false;
              })
              .catch((err) => {
                console.error("Error during light refresh:", err);
                isUpdating.current = false;
              });
          } else {
            isUpdating.current = false;
          }
        }
      } else if (userRole === "student" && currentStudentId) {
        // For students, do light refreshes more often
        // Verify booking status less frequently
        if (isFullRefresh) {
          verifyBookingStatus()
            .then(() => {
              setLastDataUpdate(Date.now());
              isUpdating.current = false;
            })
            .catch((err) => {
              console.error("Error verifying booking status:", err);
              isUpdating.current = false;
            });
        } else {
          // Just check if tutor has added grades or feedback
          isUpdating.current = false;
        }
      } else {
        isUpdating.current = false;
      }
    }, 30000); // Increased to 30 seconds to reduce API load

    // Clean up interval on component unmount
    return () => {
      console.log("Cleaning up refresh interval");
      clearInterval(refreshInterval);
    };
  }, [
    userRole,
    currentTutorId,
    currentStudentId,
    fetchConfirmedStudents,
    regularFetch,
    verifyBookingStatus,
    isPageInitialized,
    selectedStudent,
    selectedModules,
    lastDataUpdate,
  ]);

  return (
    <div className="progress-tracking-container">
      {/* Only show content once data is loaded to prevent flickering */}
      {isDataLoaded && isPageInitialized ? (
        <>
          <div className="header-container">
            {/* Left Section - Tutor Display */}
            {userRole === "tutor" ? (
              <div className="select-tutor-container">
                <label htmlFor="tutor-select" className="select-label">
                  Tutor:
                </label>
                <div className="tutor-name-display">
                  <strong>{selectedTutor || "No Tutor Name"}</strong>
                </div>
              </div>
            ) : (
              /* For students, show their assigned tutor name */
              <div className="select-tutor-container">
                <label className="select-label">Your Tutor:</label>
                <div className="tutor-name-display">
                  <strong>{selectedTutor || "No tutor assigned yet"}</strong>
                </div>
              </div>
            )}

            {/* Center Section - Student Dropdown for tutors */}
            {userRole === "tutor" && (
              <div className="select-student-container">
                <label htmlFor="student-select" className="select-label">
                  Student:
                </label>
                <select
                  id="student-select"
                  className="select-student-dropdown"
                  value={selectedStudent}
                  onChange={(e) => {
                    const selectedName = e.target.value;
                    const selectedStudentData =
                      studentsDataRef.current[selectedName];
                    setSelectedStudent(selectedName);
                    setSelectedStudentId(selectedStudentData?.id || "");
                    localStorage.setItem("selectedStudent", selectedName);
                    localStorage.setItem(
                      "selectedStudentId",
                      selectedStudentData?.id || ""
                    );
                  }}
                  disabled={tutorStudents.length === 0}
                >
                  {tutorStudents.length > 0 ? (
                    tutorStudents.map((student) => (
                      <option key={student} value={student}>
                        {student}
                      </option>
                    ))
                  ) : (
                    <option value="">No students assigned</option>
                  )}
                </select>
              </div>
            )}

            {/* For students, show their name */}
            {userRole === "student" && (
              <div className="student-name-container">
                <label className="select-label">Student:</label>
                <div className="student-name-display">
                  <strong>
                    {localStorage.getItem("userName") || selectedStudent || ""}
                  </strong>
                </div>
              </div>
            )}

            {/* Right Section - Add Grades Button */}
            <div className="right-buttons">
              {userRole === "tutor" && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowGradeModal(true)}
                  disabled={tutorStudents.length === 0 || !selectedStudent}
                >
                  Add Grades
                </button>
              )}
            </div>
          </div>

          {/* Loading indicator - only show during initial loading, not during refresh */}
          {isLoading && (
            <div className="loading-overlay">
              <div className="loading-spinner"></div>
            </div>
          )}

          {/* Tutor notification */}
          {userRole === "tutor" && showTutorNotification && (
            <div className="tutor-notification">
              <p>{tutorNotification}</p>
            </div>
          )}

          {/* Message when tutor has no assigned students */}
          {userRole === "tutor" && tutorStudents.length === 0 && (
            <div className="no-students-message">
              <p>
                You don&apos;t have any students with confirmed bookings yet.
                Once students book and confirm sessions with you, they will
                appear here.
              </p>
            </div>
          )}

          {/* Temporary message display */}
          {showMessage && (
            <div className="message-overlay">
              <div className="message-content">
                <p>{message}</p>
              </div>
            </div>
          )}

          {userRole === "student" ? (
            <div className="content">
              {/* Pass unique chart key to prevent chart ID conflicts */}
              <ProgressOverview
                studentData={studentData}
                selectedModules={selectedModules}
                selectedGoals={selectedGoals}
                selectedNeeds={selectedNeeds}
                needsChartLabels={memoizedChartLabels}
                needsChartData={memoizedChartData}
                chartKey={chartKeys.progressOverviewKey}
              />

              <GradesCard
                studentData={studentData}
                selectedModules={selectedModules}
              />

              {/* Modified Module Selection Area */}
              <div className="card">
                <div className="module-card-header">
                  <h3>Module Selection</h3>
                  {selectedModules.length > 0 && (
                    <div className="module-card-buttons">
                      <button
                        className="btn btn-primary"
                        onClick={handleModuleSubmit}
                        disabled={isLoading || isUpdating.current}
                      >
                        Save Modules
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={handleDeleteAllModules}
                        disabled={
                          isLoading ||
                          savedModules.length === 0 ||
                          isUpdating.current
                        }
                      >
                        Delete All Modules
                      </button>
                    </div>
                  )}
                </div>

                {isModulesLoading ? (
                  <div className="loading-container">Loading modules...</div>
                ) : modulesError ? (
                  <div className="error-container">{modulesError}</div>
                ) : (
                  <ModuleSelection
                    selectedModules={selectedModules}
                    setSelectedModules={handleModuleSelection}
                    showTemporaryMessage={showTemporaryMessage}
                    availableModules={modulesList}
                    modulesWithIds={modulesWithIds}
                    savedModules={savedModules}
                    onDeleteModule={handleDeleteModule}
                    isLoading={isLoading || isUpdating.current}
                  />
                )}
              </div>

              {/* Pass unique chart key to prevent chart ID conflicts */}
              <GoalsNeeds
                studentData={studentData}
                selectedModules={selectedModules}
                onGoalsNeedsChange={handleGoalsNeedsChange}
                chartKey={chartKeys.goalsNeedsKey}
              />
            </div>
          ) : (
            <div className="content">
              {/* Always render the tutor dashboard, even when no students are selected */}
              <TutorDashboard
                studentData={{
                  ...studentData,
                  selectedModules: selectedModules,
                }}
                selectedModules={selectedModules}
              />

              {/* Only show student-specific components when a student is selected */}
              {selectedStudent && (
                <>
                  <StudentProgress
                    studentData={studentData}
                    selectedModules={selectedModules}
                  />

                  {/* Pass unique chart key to prevent chart ID conflicts */}
                  <StudentNeeds
                    studentData={studentData}
                    needsChartLabels={memoizedChartLabels}
                    needsChartData={memoizedChartData}
                    goalsNeedsUpdate={goalsNeedsUpdate}
                    chartKey={chartKeys.goalsNeedsKey}
                  />

                  <StudentTracker studentData={studentData} />
                </>
              )}
            </div>
          )}

          {/* Grade Input Modal */}
          <GradeForm
            showGradeModal={showGradeModal}
            setShowGradeModal={setShowGradeModal}
            selectedStudent={selectedStudent}
            moduleGrades={moduleGrades}
            setModuleGrades={setModuleGrades}
            onSubmit={handleGradeSubmit}
            selectedModules={selectedModules}
          />
        </>
      ) : (
        /* Show loading spinner while initial data is being loaded */
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Loading your data...</p>
        </div>
      )}

      <style jsx>{`
        .progress-tracking-container {
          padding: 15px;
          min-height: 100vh;
        }

        .header-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding: 15px;
          background-color: #f8f9fa;
          border-radius: 5px;
          border: 1px solid #dee2e6;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }

        .select-label {
          font-weight: bold;
          margin-right: 10px;
          color: #495057;
        }

        .select-tutor-dropdown,
        .select-student-dropdown {
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #ced4da;
          background-color: white;
          font-size: 14px;
          min-width: 180px;
        }

        .tutor-name-display,
        .student-name-display {
          display: inline-block;
          padding: 8px 12px;
          background-color: #e9ecef;
          border-radius: 4px;
          border: 1px solid #ced4da;
          min-width: 150px;
          text-align: center;
        }

        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(255, 255, 255, 0.7);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }

        .loading-overlay p {
          margin-top: 15px;
          font-weight: 500;
          color: #333;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 5px solid #f3f3f3;
          border-top: 5px solid #3498db;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .message-overlay {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 1001;
          animation: fadeInOut 3s ease-in-out;
        }

        .message-content {
          background-color: #4caf50;
          color: white;
          padding: 15px 25px;
          border-radius: 5px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
          font-weight: bold;
        }

        @keyframes fadeInOut {
          0% {
            opacity: 0;
          }
          20% {
            opacity: 1;
          }
          80% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }

        .no-students-message {
          text-align: center;
          margin: 2rem;
          padding: 1.5rem;
          background-color: #f8f9fa;
          border-radius: 5px;
          border: 1px solid #dee2e6;
          color: #6c757d;
          font-size: 16px;
        }

        .tutor-notification {
          margin: 1rem;
          padding: 0.8rem 1.2rem;
          background-color: #fff3cd;
          border-radius: 5px;
          border-left: 4px solid #ffc107;
          font-weight: 500;
        }

        .btn {
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .btn-primary {
          background-color: #007bff;
          color: white;
          border: 1px solid #0069d9;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #0069d9;
        }

        .btn-danger {
          background-color: #dc3545;
          color: white;
          border: 1px solid #c82333;
        }

        .btn-danger:hover:not(:disabled) {
          background-color: #c82333;
        }

        .btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .loading-container {
          text-align: center;
          padding: 20px;
          color: #6c757d;
        }

        .error-container {
          text-align: center;
          padding: 20px;
          color: #dc3545;
          border: 1px solid #f5c6cb;
          background-color: #f8d7da;
          border-radius: 4px;
          margin: 10px 0;
        }

        .module-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .module-card-buttons {
          display: flex;
          gap: 10px;
        }

        .content {
          margin-top: 20px;
        }

        .card {
          background-color: white;
          border-radius: 5px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 20px;
          margin-bottom: 20px;
        }
      `}</style>
    </div>
  );
}

export default ProgressTracking;