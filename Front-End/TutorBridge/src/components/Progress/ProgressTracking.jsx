import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import './Progress.css';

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

// Tutor data - moved outside component to prevent recreation
const tutorsData = {
  "Dr. Smith": {
    id: 1,
    name: "Dr. Smith",
    department: "Computer Science",
    students: ["Alice", "Bob"] // Dr. Smith's students
  },
  "Dr. Maneesh": {
    id: 2,
    name: "Dr. Maneesh",
    department: "Mathematics",
    students: ["Charlie"] // Dr. Maneesh's student 
  },
  "Prof. Johnson": {
    id: 3,
    name: "Prof. Johnson",
    department: "Engineering",
    students: ["Dave"] // Prof. Johnson's student
  }
};

// Student data - moved outside component for reference
const initialStudentsData = {
  Alice: {
    name: "Alice",
    tutor: "Dr. Smith",
    progress: [70, 30],
    grades: [80, 85, 75],
    letterGrades: {
      "Module 1": "A",
      "Module 2": "A-",
      "Module 3": "B+"
    },
    gradesSubmitted: false, // Changed to true for testing
    modules: [25, 35, 40],
    needs: [30, 30, 20, 20],
    tracker: [3, 4, 5],
    goalSelections: [],
    needSelections: [],
    selectionSubmitted: false,
    moduleDetails: [
      { name: "Module 1", progress: 85, description: "Introduction to the Subject" },
      { name: "Module 2", progress: 65, description: "Core Concepts" },
      { name: "Module 3", progress: 45, description: "Advanced Topics" }
    ]
  },
  Bob: {
    name: "Bob",
    tutor: "Dr. Smith",
    progress: [60, 40],
    grades: [55, 60, 65],
    letterGrades: {
      "Module 1": "C+",
      "Module 2": "C",
      "Module 3": "B-"
    },
    gradesSubmitted: false, // Changed to true for testing
    modules: [30, 25, 45],
    needs: [25, 35, 25, 15],
    tracker: [2, 3, 3],
    goalSelections: [],
    needSelections: [],
    selectionSubmitted: false,
    moduleDetails: [
      { name: "Module 1", progress: 70, description: "Introduction to the Subject" },
      { name: "Module 2", progress: 55, description: "Core Concepts" },
      { name: "Module 3", progress: 40, description: "Advanced Topics" }
    ]
  },
  Charlie: {
    name: "Charlie",
    tutor: "Dr. Maneesh",
    progress: [50, 50],
    grades: [45, 55, 60],
    letterGrades: {},
    gradesSubmitted: true,
    modules: [20, 40, 40],
    needs: [20, 40, 30, 10],
    tracker: [2, 2, 3],
    goalSelections: [],
    needSelections: [],
    selectionSubmitted: false,
    moduleDetails: [
      { name: "Module 1", progress: 60, description: "Introduction to the Subject" },
      { name: "Module 2", progress: 40, description: "Core Concepts" },
      { name: "Module 3", progress: 30, description: "Advanced Topics" }
    ]
  },
  Dave: {
    name: "Dave",
    tutor: "Prof. Johnson",
    progress: [65, 35],
    grades: [70, 65, 75],
    letterGrades: {},
    gradesSubmitted: false,
    modules: [30, 35, 35],
    needs: [25, 25, 25, 25],
    tracker: [3, 3, 4],
    goalSelections: [],
    needSelections: [],
    selectionSubmitted: false,
    moduleDetails: [
      { name: "Module 1", progress: 75, description: "Introduction to the Subject" },
      { name: "Module 2", progress: 60, description: "Core Concepts" },
      { name: "Module 3", progress: 50, description: "Advanced Topics" }
    ]
  }
};

// Student ID mapping - defined once outside the component
const studentIdMap = {
  "Alice": 1,
  "Bob": 2,
  "Charlie": 3,
  "Dave": 4
};

function ProgressTracking() {
  // Create a mutable ref to store the students data that can be modified
  // without triggering re-renders when we don't need them
  const studentsDataRef = useRef({...initialStudentsData});
  
  // API request states
  const [isLoading, setIsLoading] = useState(false);
  const apiControllers = useRef({});
  
  // User role and selection states
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "student");
  const [selectedStudent, setSelectedStudent] = useState(localStorage.getItem("selectedStudent") || "Alice");
  const [selectedTutor, setSelectedTutor] = useState(localStorage.getItem("selectedTutor") || "Dr. Smith");
  const [tutorStudents, setTutorStudents] = useState(tutorsData[localStorage.getItem("selectedTutor") || "Dr. Smith"]?.students || []);
  
  // Student data state - create dedicated states for each data type to prevent cascading updates
  const [studentData, setStudentData] = useState(initialStudentsData["Alice"]);
  const [selectedModules, setSelectedModules] = useState([]);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [selectedNeeds, setSelectedNeeds] = useState([]);
  
  // Module states
  const [modulesList, setModulesList] = useState([]);
  const [modulesWithIds, setModulesWithIds] = useState([]);
  const [isModulesLoading, setIsModulesLoading] = useState(true);
  const [modulesError, setModulesError] = useState(null);
  const [savedModules, setSavedModules] = useState([]);
  
  // UI states
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [needsChartLabels, setNeedsChartLabels] = useState(['Algorithms', 'Usability', 'Development', 'Other']);
  const [needsChartData, setNeedsChartData] = useState([30, 30, 20, 20]);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [showTutorNotification, setShowTutorNotification] = useState(false);
  const [tutorNotification, setTutorNotification] = useState("");
  
  // Grade state
  const [moduleGrades, setModuleGrades] = useState({
    "Module 1": "",
    "Module 2": "",
    "Module 3": ""
  });
  
  // Optimized API request function with cancellation support
  const apiRequest = useCallback(async (url, options = {}) => {
    // Cancel any previous request to this URL
    if (apiControllers.current[url]) {
      apiControllers.current[url].abort();
    }
    
    // Create a new controller for this request
    const controller = new AbortController();
    apiControllers.current[url] = controller;
    
    const defaultOptions = {
      mode: 'cors',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      signal: controller.signal
    };

    const mergedOptions = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...(options.headers || {})
      }
    };

    try {
      const response = await fetch(url, mergedOptions);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      return await response.json();
    } catch (err) {
      // Don't throw for aborted requests
      if (err.name === 'AbortError') {
        return null;
      }
      throw err;
    } finally {
      // Clean up controller reference
      delete apiControllers.current[url];
    }
  }, []);
  
  // Helper function to extract display text from goal/need string - memoized
  const getDisplayText = useCallback((value) => {
    if (!value) return '';
    const parts = value.split(':');
    return parts.length > 2 ? parts[2] : (typeof value === 'string' ? value : String(value));
  }, []);

  // Transform selections for display - memoized
  const transformSelections = useCallback((selections) => {
    if (!selections || !Array.isArray(selections)) return [];
    return selections.map(item => 
      typeof item === 'string' && item.includes(':') ? getDisplayText(item) : item
    );
  }, [getDisplayText]);

  // Get current student ID - memoized to prevent recalculation
  const currentStudentId = useMemo(() => studentIdMap[selectedStudent], [selectedStudent]);
  
  // Display temporary message
  const showTemporaryMessage = useCallback((msg) => {
    setMessage(msg);
    setShowMessage(true);
    setTimeout(() => {
      setShowMessage(false);
    }, 3000);
  }, []);

  // Handle role change
  const handleRoleChange = useCallback((newRole) => {
    setUserRole(newRole);
    localStorage.setItem("userRole", newRole);
    
    if (newRole === "tutor") {
      // If switching to tutor, load the previously selected tutor or default
      const storedTutor = localStorage.getItem("selectedTutor") || "Dr. Smith";
      setSelectedTutor(storedTutor);
      
      // Get this tutor's students
      const students = tutorsData[storedTutor]?.students || [];
      setTutorStudents(students);
      
      // Select the first student of this tutor
      if (students.length > 0) {
        const student = students[0];
        setSelectedStudent(student);
        localStorage.setItem("selectedStudent", student);
      }
    } else {
      // If switching to student, load the previously selected student or default
      const storedStudent = localStorage.getItem("selectedStudent") || "Alice";
      setSelectedStudent(storedStudent);
    }
  }, []);
  
  // Fetch goals and needs for a module - memoized
  const fetchGoalsNeeds = useCallback(async (moduleName) => {
    if (!moduleName) return { goals: [], needs: [] };
    
    try {
      // URL encode the module name to handle spaces
      const encodedModule = encodeURIComponent(moduleName);
      
      // Make the request to the correct endpoint
      const data = await apiRequest(`http://localhost:8080/api/module-goals-needs/by-module-name/${encodedModule}?_=${Date.now()}`);
      
      // Extract goals and needs from response
      return {
        goals: data?.goals || [],
        needs: data?.needs || []
      };
    } catch (error) {
      return { goals: [], needs: [] };
    }
  }, [apiRequest]);
  
  // Initialize component on first load - combines several init effects
  useEffect(() => {
    // Get stored role
    const storedRole = localStorage.getItem("userRole") || "student";
    const storedTutor = localStorage.getItem("selectedTutor") || "Dr. Smith";
    const storedStudent = localStorage.getItem("selectedStudent") || "Alice";
    
    // Set initial states without causing cascading updates
    setUserRole(storedRole);
    setSelectedTutor(storedTutor);
    
    const students = tutorsData[storedTutor]?.students || [];
    setTutorStudents(students);
    
    // Select student based on role
    if (storedRole === "tutor") {
      // For tutor role, select a valid student for this tutor
      if (students.includes(storedStudent)) {
        setSelectedStudent(storedStudent);
      } else if (students.length > 0) {
        const newStudent = students[0];
        setSelectedStudent(newStudent);
        localStorage.setItem("selectedStudent", newStudent);
      }
    } else {
      // For student role, just use stored student
      setSelectedStudent(storedStudent);
    }
    
    // Set initial student data
    if (initialStudentsData[storedStudent]) {
      setStudentData(initialStudentsData[storedStudent]);
    }
    
    // Cleanup function to cancel any pending requests
    return () => {
      Object.values(apiControllers.current).forEach(controller => {
        controller.abort();
      });
    };
  }, []);
  
  // Handle tutor change
  useEffect(() => {
    if (userRole === "tutor") {
      // Get students assigned to this tutor
      const students = tutorsData[selectedTutor]?.students || [];
      setTutorStudents(students);
      
      // If no students or current selection isn't in list, select first student
      if (students.length > 0 && (!selectedStudent || !students.includes(selectedStudent))) {
        const newStudent = students[0];
        setSelectedStudent(newStudent);
        localStorage.setItem("selectedStudent", newStudent);
      }
      
      // Store selected tutor
      localStorage.setItem("selectedTutor", selectedTutor);
    }
  }, [selectedTutor, userRole, selectedStudent]);
  
  // Save selected student when it changes
  useEffect(() => {
    if (selectedStudent) {
      localStorage.setItem("selectedStudent", selectedStudent);
      
      // Get the student data
      if (studentsDataRef.current[selectedStudent]) {
        const currentStudentData = studentsDataRef.current[selectedStudent];
        
        // Update student data without causing cascading updates
        setStudentData(currentStudentData);
        
        // Set goals and needs separately
        setSelectedGoals(currentStudentData.goalSelections || []);
        setSelectedNeeds(currentStudentData.needSelections || []);
        
        // Get the tutor for this student in student view
        if (userRole === "student") {
          const studentTutor = currentStudentData.tutor;
          if (studentTutor && studentTutor !== selectedTutor) {
            setSelectedTutor(studentTutor);
          }
        }
        
        // Update module grades
        if (currentStudentData.letterGrades) {
          // Create new object to prevent reference issues
          const newModuleGrades = {};
          
          // Initialize with defaults
          newModuleGrades["Module 1"] = currentStudentData.letterGrades["Module 1"] || "";
          newModuleGrades["Module 2"] = currentStudentData.letterGrades["Module 2"] || "";
          newModuleGrades["Module 3"] = currentStudentData.letterGrades["Module 3"] || "";
          
          setModuleGrades(newModuleGrades);
        } else {
          // Reset to empty grades
          setModuleGrades({
            "Module 1": "",
            "Module 2": "",
            "Module 3": ""
          });
        }
        
        // Update chart data
        if (currentStudentData.selectionSubmitted) {
          const newLabels = [
            ...(currentStudentData.goalSelections || []),
            ...(currentStudentData.needSelections || [])
          ];
          
          if (newLabels.length > 0) {
            setNeedsChartLabels(newLabels);
            setNeedsChartData(Array(newLabels.length).fill(100 / newLabels.length));
          } else {
            setNeedsChartLabels(['Algorithms', 'Usability', 'Development', 'Other']);
            setNeedsChartData(currentStudentData.needs || [25, 25, 25, 25]);
          }
        } else {
          setNeedsChartLabels(['Algorithms', 'Usability', 'Development', 'Other']);
          setNeedsChartData(currentStudentData.needs || [25, 25, 25, 25]);
        }
      }
    }
  }, [selectedStudent, userRole, selectedTutor]);
  
  // Fetch modules from the API - combine with other API calls to reduce effects
  useEffect(() => {
    const fetchModules = async () => {
      try {
        setIsModulesLoading(true);
        
        // Add timestamp to prevent caching
        const data = await apiRequest(`http://localhost:8080/api/modules?_=${Date.now()}`);
        
        if (Array.isArray(data)) {
          // Store full module objects with IDs
          setModulesWithIds(data);
          
          // Extract module names for the dropdown
          const moduleNames = data.map(module => module.name);
          setModulesList(moduleNames);
          setModulesError(null);
        } else {
          setModulesError('Received invalid data format from server');
          // Fallback to hard-coded modules
          setModulesList([
            "Advanced Clinical Practice", "Aerospace Engineering", "Anthropology",
            "Art Psychotherapy", "Arts and Health", "Biomedical Sciences",
            "Business School", "Chemical Engineering", "Civil Engineering"
          ]);
        }
      } catch (err) {
        setModulesError('Failed to load modules from server');
        // Fallback to hard-coded modules
        setModulesList([
          "Advanced Clinical Practice", "Aerospace Engineering", "Anthropology",
          "Art Psychotherapy", "Arts and Health", "Biomedical Sciences",
          "Business School", "Chemical Engineering", "Civil Engineering"
        ]);
      } finally {
        setIsModulesLoading(false);
      }
    };

    fetchModules();
  }, [apiRequest]);
  
  // Fetch saved modules for the selected student
  useEffect(() => {
    if (!currentStudentId || modulesWithIds.length === 0) {
      return;
    }
    
    const fetchSavedModules = async () => {
      setIsLoading(true);
      try {
        const data = await apiRequest(`http://localhost:8080/api/students/${currentStudentId}/modules?_=${Date.now()}`);
        
        if (Array.isArray(data)) {
          setSavedModules(data);
          
          // Update selected modules based on saved data
          const moduleNames = data.map(sm => {
            const module = sm.module;
            return module ? module.name : null;
          }).filter(Boolean);
          
          // Set selected modules without causing cascading updates
          setSelectedModules(moduleNames);
          
          // If there's at least one module, fetch its goals and needs
          if (moduleNames.length > 0 && data[0]?.module?.name) {
            fetchGoalsNeeds(data[0].module.name);
          }
        }
      } catch (err) {
        // Silent fail
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSavedModules();
  }, [currentStudentId, modulesWithIds, apiRequest, fetchGoalsNeeds]);
  
  // Update goals and needs when they change
  // Careful not to create circular dependencies
  useEffect(() => {
    // Only proceed if we have valid goals/needs and they're different from current data
    if (!selectedStudent || 
        !Array.isArray(selectedGoals) || 
        !Array.isArray(selectedNeeds) ||
        (selectedGoals.length === 0 && selectedNeeds.length === 0)) {
      return;
    }
    
    // Transform for display
    const transformedGoals = transformSelections(selectedGoals);
    const transformedNeeds = transformSelections(selectedNeeds);
    
    // Skip if nothing to update
    if (transformedGoals.length === 0 && transformedNeeds.length === 0) {
      return;
    }
    
    // Update chart data
    const newLabels = [...transformedGoals, ...transformedNeeds];
    setNeedsChartLabels(newLabels);
    setNeedsChartData(Array(newLabels.length).fill(100 / newLabels.length));
    
    // Update the reference without triggering a re-render cascade
    if (studentsDataRef.current[selectedStudent]) {
      studentsDataRef.current[selectedStudent] = {
        ...studentsDataRef.current[selectedStudent],
        goalSelections: transformedGoals,
        needSelections: transformedNeeds,
        selectionSubmitted: true
      };
    }
    
    // Update student data state in a minimized way
    setStudentData(prev => ({
      ...prev,
      goalSelections: transformedGoals,
      needSelections: transformedNeeds,
      selectionSubmitted: true
    }));
  }, [selectedStudent, selectedGoals, selectedNeeds, transformSelections]);
  
  // Submit modules selection to the backend
  const handleModuleSubmit = useCallback(async () => {
    if (!currentStudentId) {
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }
    
    if (selectedModules.length < 1) {
      showTemporaryMessage("Please select at least 1 module.");
      return false;
    }
    
    setIsLoading(true);
    
    // Track successes and failures
    let successCount = 0;
    let failureCount = 0;
    
    try {
      // Process each selected module
      const savePromises = selectedModules.map(async (moduleName) => {
        // Find the module ID based on the name
        const module = modulesWithIds.find(m => m.name === moduleName);
        
        if (!module) {
          return { success: false, error: `Module not found: ${moduleName}` };
        }
        
        // Check if this module is already saved for this student
        const isAlreadySaved = savedModules.some(sm => 
          sm.studentId === currentStudentId && sm.module.id === module.id
        );
        
        if (isAlreadySaved) {
          return { success: true, message: `Module ${moduleName} already saved` };
        }
        
        try {
          // Prepare request body
          const requestBody = {
            studentId: currentStudentId,
            module: module,
            progress: 0
          };
          
          // Send the student-module relationship to the API
          await apiRequest(`http://localhost:8080/api/students/${currentStudentId}/modules`, {
            method: 'POST',
            body: JSON.stringify(requestBody)
          });
          
          return { success: true, message: `Saved module ${moduleName}` };
        } catch (error) {
          return { success: false, error: `Error saving module ${moduleName}: ${error.message}` };
        }
      });
      
      // Process all save operations in parallel
      const results = await Promise.all(savePromises);
      
      // Count successes and failures
      successCount = results.filter(r => r.success).length;
      failureCount = results.filter(r => !r.success).length;
      
      // Update the ref data
      if (studentsDataRef.current[selectedStudent]) {
        studentsDataRef.current[selectedStudent].selectedModules = [...selectedModules];
      }
      
      // Update saved modules
      const updatedModules = await apiRequest(`http://localhost:8080/api/students/${currentStudentId}/modules?_=${Date.now()}`);
      
      if (Array.isArray(updatedModules)) {
        setSavedModules(updatedModules);
      }
      
      // Display results
      if (failureCount === 0) {
        showTemporaryMessage(`All ${successCount} modules saved successfully!`);
        return true;
      } else {
        showTemporaryMessage(`Saved ${successCount} modules, ${failureCount} failed.`);
        return successCount > 0;
      }
    } catch (err) {
      console.error("Delete module error:", err);
      showTemporaryMessage("Error saving modules. Check console for details.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [currentStudentId, selectedModules, modulesWithIds, savedModules, apiRequest, selectedStudent, showTemporaryMessage]);
  
// Delete a student's module
const handleDeleteModule = useCallback(async (savedModuleId) => {
  if (!currentStudentId) {
    showTemporaryMessage("Error: Student ID not found.");
    return false;
  }
  
  setIsLoading(true);
  
  try {
    // More detailed logging
    console.log(`Attempting to delete module ID: ${savedModuleId} for student ID: ${currentStudentId}`);
    
    const response = await fetch(`http://localhost:8080/api/students/${currentStudentId}/modules/${savedModuleId}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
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
    
    // Update saved modules list
    setSavedModules(prev => prev.filter(module => module.id !== savedModuleId));
    
    showTemporaryMessage("Module deleted successfully!");
    
    // Refresh saved modules
    const data = await apiRequest(`http://localhost:8080/api/students/${currentStudentId}/modules?_=${Date.now()}`);
    
    if (Array.isArray(data)) {
      setSavedModules(data);
      
      // Update selected modules based on what's still saved
      const moduleNames = data.map(sm => sm.module?.name).filter(Boolean);
      setSelectedModules(moduleNames);
      
      // Update ref data
      if (studentsDataRef.current[selectedStudent]) {
        studentsDataRef.current[selectedStudent].selectedModules = moduleNames;
      }
    }
    
    return true;
  } catch (error) {
    console.error("Delete module error:", error);
    showTemporaryMessage(`Error deleting module: ${error.message}`);
    return false;
  } finally {
    setIsLoading(false);
  }
}, [currentStudentId, apiRequest, selectedStudent, showTemporaryMessage]);

// Delete all modules for a student
const handleDeleteAllModules = useCallback(async () => {
  if (!currentStudentId) {
    showTemporaryMessage("Error: Student ID not found.");
    return false;
  }
  
  if (savedModules.length === 0) {
    showTemporaryMessage("No modules to delete.");
    return false;
  }
  
  setIsLoading(true);
  
  try {
    console.log(`Attempting to delete all modules for student ID: ${currentStudentId}`);
    
    // Create a promise for each delete operation with better error handling
    const deleteResults = await Promise.allSettled(
      savedModules.map(async (module) => {
        try {
          const response = await fetch(`http://localhost:8080/api/students/${currentStudentId}/modules/${module.id}`, {
            method: 'DELETE',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          });
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error(`Failed to delete module ${module.id}: ${response.status} - ${errorText}`);
            return { success: false, moduleId: module.id, error: errorText };
          }
          
          return { success: true, moduleId: module.id };
        } catch (err) {
          console.error(`Error deleting module ${module.id}:`, err);
          return { success: false, moduleId: module.id, error: err.message };
        }
      })
    );
    
    // Count successes and failures
    const successes = deleteResults.filter(result => 
      result.status === 'fulfilled' && result.value.success
    ).length;
    
    const failures = deleteResults.length - successes;
    
    console.log(`Delete results: ${successes} successful, ${failures} failed`);
    
    if (failures === 0) {
      // All deletions were successful
      setSelectedModules([]);
      setSavedModules([]);
      
      // Update ref data
      if (studentsDataRef.current[selectedStudent]) {
        studentsDataRef.current[selectedStudent].selectedModules = [];
      }
      
      showTemporaryMessage(`All ${successes} modules deleted successfully.`);
      return true;
    } else if (successes > 0) {
      // Partial success
      showTemporaryMessage(`Deleted ${successes} modules, but ${failures} failed. Check console for details.`);
      
      // Refresh the module list to show what remains
      const data = await apiRequest(`http://localhost:8080/api/students/${currentStudentId}/modules?_=${Date.now()}`);
      
      if (Array.isArray(data)) {
        setSavedModules(data);
        const moduleNames = data.map(sm => sm.module?.name).filter(Boolean);
        setSelectedModules(moduleNames);
        
        if (studentsDataRef.current[selectedStudent]) {
          studentsDataRef.current[selectedStudent].selectedModules = moduleNames;
        }
      }
      
      return successes > 0;
    } else {
      // Complete failure
      showTemporaryMessage("Failed to delete any modules. Check console for details.");
      return false;
    }
  } catch (error) {
    console.error("Error in deleteAllModules:", error);
    showTemporaryMessage(`Error deleting modules: ${error.message}`);
    return false;
  } finally {
    setIsLoading(false);
  }
}, [currentStudentId, savedModules, apiRequest, selectedStudent, showTemporaryMessage]);
  
  // Submit grades
  const handleGradeSubmit = useCallback(async () => {
    if (!currentStudentId) {
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }

    // Use the selected modules if available, otherwise use default modules
    const modulesToSubmit = selectedModules.length > 0 
      ? selectedModules 
      : ["Module 1", "Module 2", "Module 3"];
    
    setIsLoading(true);

    try {
      // Process all grades in parallel
      const gradePromises = modulesToSubmit.map(async (moduleName) => {
        // Find the corresponding module ID
        const module = modulesWithIds.find(m => m.name === moduleName);
        
        if (!module) {
          return { success: false, error: `Module not found: ${moduleName}` };
        }

        const letterGrade = moduleGrades[moduleName];
        
        if (!letterGrade) {
          return { success: false, error: `No grade submitted for ${moduleName}` };
        }

        // Prepare request body
        const requestBody = {
          studentId: currentStudentId,
          moduleId: module.id,
          letterGrade: letterGrade
        };

        try {
          // Send grade to backend
          await apiRequest('http://localhost:8080/api/grades', {
            method: 'POST',
            body: JSON.stringify(requestBody)
          });
          
          return { success: true, message: `Saved grade for ${moduleName}` };
        } catch (error) {
          return { success: false, error: `Failed to submit grade for ${moduleName}: ${error.message}` };
        }
      });
      
      // Wait for all grade submissions
      const results = await Promise.all(gradePromises);
      const successCount = results.filter(r => r.success).length;
      
      if (successCount > 0) {
        // Update the ref data
        if (studentsDataRef.current[selectedStudent]) {
          studentsDataRef.current[selectedStudent].letterGrades = {...moduleGrades};
          studentsDataRef.current[selectedStudent].gradesSubmitted = true; // CHANGED TO TRUE
          
          // Convert letter grades to numeric for the chart
          const numericGrades = modulesToSubmit.map(module => {
            const letterGrade = moduleGrades[module];
            return letterGrade ? letterGradeToNumeric[letterGrade] : 0;
          });
          
          studentsDataRef.current[selectedStudent].grades = numericGrades;
        }
        
        // Update the current student data state
        setStudentData(prev => ({
          ...prev,
          letterGrades: {...moduleGrades},
          gradesSubmitted: true, // CHANGED TO TRUE
          grades: modulesToSubmit.map(module => {
            const letterGrade = moduleGrades[module];
            return letterGrade ? letterGradeToNumeric[letterGrade] : 0;
          })
        }));
        
        setShowGradeModal(false);
        showTemporaryMessage("Grades have been successfully added.");
        return true;
      } else {
        showTemporaryMessage("Failed to submit any grades. Please try again.");
        return false;
      }
    } catch (error) {
      showTemporaryMessage("Failed to submit grades. Please try again.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [currentStudentId, selectedModules, modulesWithIds, moduleGrades, apiRequest, selectedStudent, showTemporaryMessage]);
  
  // Handle goals and needs changes
  const handleGoalsNeedsChange = useCallback((data) => {
    // Check for valid data to prevent unnecessary updates
    if (!data) return;
    
    // Update goal and need selections without cascading updates
    setSelectedGoals(data.goals || []);
    setSelectedNeeds(data.needs || []);
    
    // Update the student data directly
    setStudentData(prev => ({
      ...prev,
      goalSelections: data.goals || [],
      needSelections: data.needs || [],
      customComments: data.customComments || "",
      selectionSubmitted: data.hasData
    }));
    
    // Update the ref data
    if (studentsDataRef.current[selectedStudent]) {
      studentsDataRef.current[selectedStudent] = {
        ...studentsDataRef.current[selectedStudent],
        goalSelections: data.goals || [],
        needSelections: data.needs || [],
        customComments: data.customComments || "",
        selectionSubmitted: data.hasData
      };
    }
  }, [selectedStudent]);
  
  return (
    <div>
      <div className="header-container">
        <div className="role-switcher-container">
          <span className="role-label">
            {userRole === "tutor" ? "Tutor View" : `Student View: ${selectedStudent}`}
          </span>
        </div>
        
        {/* Student selector for development/demo in student view */}
        {userRole === "student" && (
          <div className="select-student-container">
            <label htmlFor="student-select" className="select-label">Logged in as:</label>
            <select
              id="student-select"
              className="select-student-dropdown"
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
            >
              {Object.keys(studentsDataRef.current).map(student => (
                <option key={student} value={student}>{student}</option>
              ))}
            </select>
          </div>
        )}
        
        {/* Tutor Page: Add Tutor Dropdown */}
        {userRole === "tutor" && (
          <div className="select-tutor-container">
            <label htmlFor="tutor-select" className="select-label">Tutor:</label>
            <select
              id="tutor-select"
              className="select-tutor-dropdown"
              value={selectedTutor}
              onChange={(e) => setSelectedTutor(e.target.value)}
            >
              {Object.keys(tutorsData).map(tutorName => (
                <option key={tutorName} value={tutorName}>
                  {tutorName}
                </option>
              ))}
            </select>
          </div>
        )}
        
        {/* Tutor Page: Select Student Dropdown - Only show assigned students */}
        {userRole === "tutor" && (
          <div className="select-student-container">
            <label htmlFor="student-select" className="select-label">Student:</label>
            <select
              id="student-select"
              className="select-student-dropdown"
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              disabled={tutorStudents.length === 0}
            >
              {tutorStudents.length > 0 ? (
                tutorStudents.map(student => (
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
        
        <div className="right-buttons">
          {/* Add Grades button for tutors */}
          {userRole === "tutor" && (
            <button
              className="btn btn-primary"
              onClick={() => setShowGradeModal(true)}
              disabled={tutorStudents.length === 0}
            >
              Add Grades
            </button>
          )}
        </div>
      </div>
      
      {/* Loading indicator */}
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
          <p>You don't have any students assigned yet. Please contact the administrator.</p>
        </div>
      )}
      
      {/* Student's tutor info in student view */}
      {userRole === "student" && studentData && (
        <div className="student-tutor-info">
          <p>Your tutor: <strong>{studentData.tutor}</strong></p>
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
          <ProgressOverview 
            studentData={studentData} 
            selectedModules={selectedModules}
            selectedGoals={selectedGoals}
            selectedNeeds={selectedNeeds}
            needsChartLabels={needsChartLabels}
            needsChartData={needsChartData}
          />
          
          <GradesCard studentData={studentData} selectedModules={selectedModules} />
          
          {/* Modified Module Selection Area */}
          <div className="card">
            <div className="module-card-header">
              <h3>Module Selection</h3>
              {selectedModules.length > 0 && (
                <div className="module-card-buttons">
                  <button 
                    className="btn btn-primary"
                    onClick={handleModuleSubmit}
                    disabled={isLoading}
                  >
                    Save Modules
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={handleDeleteAllModules}
                    disabled={isLoading || savedModules.length === 0}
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
                setSelectedModules={setSelectedModules}
                showTemporaryMessage={showTemporaryMessage}
                availableModules={modulesList}
                modulesWithIds={modulesWithIds}
                savedModules={savedModules}
                onDeleteModule={handleDeleteModule}
                isLoading={isLoading}
              />
            )}
          </div>
          
          <GoalsNeeds 
            studentData={studentData}
            selectedModules={selectedModules}
            onGoalsNeedsChange={handleGoalsNeedsChange}
          />
        </div>
      ) : (
        <div className="content">
          {/* Pass the studentData and selectedModules to TutorDashboard */}
          <TutorDashboard 
            studentData={{
              ...studentData,
              selectedModules: selectedModules  // Ensure selected modules are passed explicitly
            }}
            selectedModules={selectedModules}
          />
          
          <StudentProgress 
            studentData={studentData} 
            selectedModules={selectedModules}
          />
          
          <StudentNeeds 
            studentData={studentData} 
            needsChartLabels={needsChartLabels}
            needsChartData={needsChartData}
          />
          
          <StudentTracker studentData={studentData} />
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
      
      <style jsx>{`
        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(255, 255, 255, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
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
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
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
          background-color: #4CAF50;
          color: white;
          padding: 15px 25px;
          border-radius: 5px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }
        
        @keyframes fadeInOut {
          0% { opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default ProgressTracking;