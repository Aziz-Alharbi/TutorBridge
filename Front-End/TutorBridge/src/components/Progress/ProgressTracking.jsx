
import React, { useEffect, useState } from 'react';
import UserRoleSwitcher from "../Search/UserRoleSwitcher";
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

// Tutor data - each tutor has their dedicated students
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

// Student data with their assigned tutors
const studentsData = {
  Alice: {
    name: "Alice",
    tutor: "Dr. Smith", // Each student has exactly one tutor
    progress: [70, 30],
    grades: [80, 85, 75],
    letterGrades: {
      "Module 1": "A",
      "Module 2": "A-",
      "Module 3": "B+"
    },
    gradesSubmitted: true,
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
    tutor: "Dr. Smith", // Each student has exactly one tutor
    progress: [60, 40],
    grades: [55, 60, 65],
    letterGrades: {
      "Module 1": "C+",
      "Module 2": "C",
      "Module 3": "B-"
    },
    gradesSubmitted: true,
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
    tutor: "Dr. Maneesh", // Each student has exactly one tutor
    progress: [50, 50],
    grades: [45, 55, 60],
    letterGrades: {},
    gradesSubmitted: false,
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
    tutor: "Prof. Johnson", // Each student has exactly one tutor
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

// Reset all students' gradesSubmitted to false to test placeholder
Object.keys(studentsData).forEach(student => {
  studentsData[student].gradesSubmitted = false;
});

function ProgressTracking() {
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "student");
  const [selectedStudent, setSelectedStudent] = useState("Alice");
  const [selectedTutor, setSelectedTutor] = useState("Dr. Smith");
  const [tutorStudents, setTutorStudents] = useState([]);
  const [studentData, setStudentData] = useState(studentsData["Alice"]);
  const [selectedModules, setSelectedModules] = useState([]);
  const [modulesList, setModulesList] = useState([]);
  const [modulesWithIds, setModulesWithIds] = useState([]);
  const [isModulesLoading, setIsModulesLoading] = useState(true);
  const [modulesError, setModulesError] = useState(null);
  const [savedModules, setSavedModules] = useState([]);
  
  // State for goals and needs selections
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [selectedNeeds, setSelectedNeeds] = useState([]);
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [needsChartLabels, setNeedsChartLabels] = useState(['Algorithms', 'Usability', 'Development', 'Other']);
  const [needsChartData, setNeedsChartData] = useState(studentData.needs);
  
  // State for grade input modal
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [moduleGrades, setModuleGrades] = useState({
    "Module 1": "",
    "Module 2": "",
    "Module 3": ""
  });
  
  // State for tutor notification
  const [showTutorNotification, setShowTutorNotification] = useState(false);
  const [tutorNotification, setTutorNotification] = useState("");

  // Handle role change
  const handleRoleChange = (newRole) => {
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
        setSelectedStudent(students[0]);
      }
    } else {
      // If switching to student, load the previously selected student or default
      const storedStudent = localStorage.getItem("selectedStudent") || "Alice";
      setSelectedStudent(storedStudent);
    }
  };
  
  // Handle tutor change
  useEffect(() => {
    if (userRole === "tutor") {
      // Get students assigned to this tutor
      const students = tutorsData[selectedTutor]?.students || [];
      setTutorStudents(students);
      
      // If no students or current selection isn't in list, select first student
      if (students.length > 0 && (!selectedStudent || !students.includes(selectedStudent))) {
        setSelectedStudent(students[0]);
      }
      
      // Store selected tutor
      localStorage.setItem("selectedTutor", selectedTutor);
    }
  }, [selectedTutor, userRole]);

  // Initialize component on first load
  useEffect(() => {
    // Get stored role
    const storedRole = localStorage.getItem("userRole") || "student";
    setUserRole(storedRole);
    
    if (storedRole === "student") {
      // For student role, load stored student selection
      const storedStudent = localStorage.getItem("selectedStudent") || "Alice";
      setSelectedStudent(storedStudent);
    } else {
      // For tutor role, load stored tutor and their students
      const storedTutor = localStorage.getItem("selectedTutor") || "Dr. Smith";
      setSelectedTutor(storedTutor);
      
      const students = tutorsData[storedTutor]?.students || [];
      setTutorStudents(students);
      
      // Select stored student or first student of this tutor
      const storedStudent = localStorage.getItem("selectedStudent");
      if (storedStudent && students.includes(storedStudent)) {
        setSelectedStudent(storedStudent);
      } else if (students.length > 0) {
        setSelectedStudent(students[0]);
      }
    }
  }, []);
  
  // Save selected student when it changes
  useEffect(() => {
    if (selectedStudent) {
      localStorage.setItem("selectedStudent", selectedStudent);
    }
  }, [selectedStudent]);
  
  // Update the studentData when selectedStudent changes
  useEffect(() => {
    if (selectedStudent && studentsData[selectedStudent]) {
      // Get the tutor for this student in student view
      if (userRole === "student") {
        const studentTutor = studentsData[selectedStudent].tutor;
        if (studentTutor) {
          setSelectedTutor(studentTutor);
        }
      }
      
      // Update student data
      const updatedStudentData = {
        ...studentsData[selectedStudent]
      };
      setStudentData(updatedStudentData);
      
      // Update module grades based on selected student's data
      if (studentsData[selectedStudent].letterGrades) {
        // Create an object with the selected modules as keys
        const newModuleGrades = {};
        
        // First, try to use previously saved grades if they exist
        if (selectedModules && selectedModules.length > 0) {
          selectedModules.forEach(module => {
            newModuleGrades[module] = studentsData[selectedStudent].letterGrades[module] || "";
          });
        } else {
          // Fallback to default modules
          newModuleGrades["Module 1"] = studentsData[selectedStudent].letterGrades["Module 1"] || "";
          newModuleGrades["Module 2"] = studentsData[selectedStudent].letterGrades["Module 2"] || "";
          newModuleGrades["Module 3"] = studentsData[selectedStudent].letterGrades["Module 3"] || "";
        }
        
        setModuleGrades(newModuleGrades);
      } else {
        // Initialize empty grades for all selected modules
        const newModuleGrades = {};
        
        if (selectedModules && selectedModules.length > 0) {
          selectedModules.forEach(module => {
            newModuleGrades[module] = "";
          });
        } else {
          newModuleGrades["Module 1"] = "";
          newModuleGrades["Module 2"] = "";
          newModuleGrades["Module 3"] = "";
        }
        
        setModuleGrades(newModuleGrades);
      }
      
      // Update goals and needs selections
      setSelectedGoals(studentsData[selectedStudent].goalSelections || []);
      setSelectedNeeds(studentsData[selectedStudent].needSelections || []);
      
      // Update chart data
      if (studentsData[selectedStudent].selectionSubmitted) {
        const newLabels = [
          ...(studentsData[selectedStudent].goalSelections || []),
          ...(studentsData[selectedStudent].needSelections || [])
        ];
        const newData = Array(newLabels.length).fill(100 / newLabels.length);
        setNeedsChartLabels(newLabels);
        setNeedsChartData(newData);
      } else {
        setNeedsChartLabels(['Algorithms', 'Usability', 'Development', 'Other']);
        setNeedsChartData(studentsData[selectedStudent].needs);
      }
    }
  }, [selectedStudent, selectedModules, userRole]);
  
  // Fetch modules from the API
  useEffect(() => {
    const fetchModules = async () => {
      try {
        setIsModulesLoading(true);
        const response = await fetch('http://localhost:8080/api/modules');
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        
        if (Array.isArray(data)) {
          // Store full module objects with IDs
          setModulesWithIds(data);
          
          // Extract module names for the dropdown
          const moduleNames = data.map(module => module.name);
          setModulesList(moduleNames);
          setModulesError(null);
        } else {
          console.error('Unexpected API response format:', data);
          setModulesError('Received invalid data format from server');
          // Fallback to hard-coded modules if available
          setModulesList([
            "Advanced Clinical Practice", "Aerospace Engineering", "Anthropology",
            "Art Psychotherapy", "Arts and Health", "Biomedical Sciences",
            "Business School", "Chemical Engineering", "Civil Engineering"
          ]);
        }
      } catch (err) {
        console.error('Error fetching modules:', err);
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
  }, []);
  
  // Fetch saved modules for the selected student
  useEffect(() => {
    const fetchSavedModules = async () => {
      try {
        // Map student names to IDs
        const studentIdMap = {
          "Alice": 1,
          "Bob": 2,
          "Charlie": 3,
          "Dave": 4
        };
        const studentId = studentIdMap[selectedStudent];
        
        if (!studentId) {
          console.error('Student ID not found for:', selectedStudent);
          return;
        }
        
        const response = await fetch(`http://localhost:8080/api/students/${studentId}/modules`);
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        setSavedModules(data);
        
        // Update selected modules based on saved data
        if (Array.isArray(data) && modulesWithIds.length > 0) {
          const moduleNames = data.map(sm => {
            const module = sm.module;
            return module.name;
          }).filter(Boolean);
          
          setSelectedModules(moduleNames);
          
          // Also update studentData to include these selected modules
          setStudentData(prevData => ({
            ...prevData,
            selectedModules: moduleNames
          }));
        }
      } catch (err) {
        console.error('Error fetching saved modules:', err);
      }
    };
    
    if (modulesWithIds.length > 0 && selectedStudent) {
      fetchSavedModules();
    }
  }, [selectedStudent, modulesWithIds]);
  
  // Display temporary message
  const showTemporaryMessage = (msg) => {
    setMessage(msg);
    setShowMessage(true);
    setTimeout(() => {
      setShowMessage(false);
    }, 3000);
  };
  
  // Update goals and needs in ProgressOverview when they change
  useEffect(() => {
    if (studentData.selectionSubmitted) {
      const newLabels = [...selectedGoals, ...selectedNeeds];
      const newData = newLabels.length === 0 ? [] : Array(newLabels.length).fill(100 / newLabels.length);
      setNeedsChartLabels(newLabels);
      setNeedsChartData(newData);
    }
  }, [selectedGoals, selectedNeeds, studentData.selectionSubmitted]);
  
  // Submit modules selection to the backend
  const handleModuleSubmit = async () => {
    if (selectedModules.length < 1) {
      showTemporaryMessage("Please select at least 1 module.");
      return false;
    }
    
    // Map student names to IDs in the database
    const studentIdMap = {
      "Alice": 1,
      "Bob": 2,
      "Charlie": 3,
      "Dave": 4
    };
    const studentId = studentIdMap[selectedStudent];
    
    if (!studentId) {
      console.error('Student ID not found for:', selectedStudent);
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }
    
    // Track successes and failures
    let successCount = 0;
    let failureCount = 0;
    
    try {
      // For each selected module, send a request to the API
      for (const moduleName of selectedModules) {
        // Find the module ID based on the name
        const module = modulesWithIds.find(m => m.name === moduleName);
        
        if (!module) {
          console.error(`Module not found: ${moduleName}`);
          failureCount++;
          continue;
        }
        
        // Check if this module is already saved for this student
        const isAlreadySaved = savedModules.some(sm => 
          sm.studentId === studentId && sm.module.id === module.id
        );
        
        if (isAlreadySaved) {
          // Skip if already saved
          successCount++;
          continue;
        }
        
        try {
          // Prepare request body
          const requestBody = {
            studentId: studentId,
            module: module,
            progress: 0
          };
          
          // Send the student-module relationship to the API
          const response = await fetch(`http://localhost:8080/api/students/${studentId}/modules`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
          });
          
          if (!response.ok) {
            throw new Error(`Failed to save module: ${response.statusText}`);
          }
          
          successCount++;
        } catch (error) {
          console.error(`Error saving module ${moduleName}:`, error);
          failureCount++;
        }
      }
      
      // Update local data
      studentsData[selectedStudent].selectedModules = [...selectedModules];
      
      // Update the current student data with the selected modules
      setStudentData(prevData => ({
        ...prevData,
        selectedModules: [...selectedModules]
      }));
      
      // Refresh saved modules
      const response = await fetch(`http://localhost:8080/api/students/${studentId}/modules`);
      if (response.ok) {
        const data = await response.json();
        setSavedModules(data);
      }
      
      if (failureCount === 0) {
        showTemporaryMessage(`All ${successCount} modules saved successfully!`);
        return true;
      } else {
        showTemporaryMessage(`Saved ${successCount} modules, ${failureCount} failed.`);
        return successCount > 0;
      }
    } catch (err) {
      console.error('Error in module submission process:', err);
      showTemporaryMessage("Error saving modules. Check console for details.");
      return false;
    }
  };
  
  // Delete a student's module
  const handleDeleteModule = async (savedModuleId) => {
    // Map student names to IDs in the database
    const studentIdMap = {
      "Alice": 1,
      "Bob": 2,
      "Charlie": 3,
      "Dave": 4
    };
    const studentId = studentIdMap[selectedStudent];
    
    if (!studentId) {
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }
    
    try {
      const response = await fetch(`http://localhost:8080/api/students/${studentId}/modules/${savedModuleId}`, {
        method: 'DELETE', });
      
      if (!response.ok) {
        throw new Error(`Failed to delete module: ${response.statusText}`);
      }
      
      // Update saved modules list
      setSavedModules(prev => prev.filter(module => module.id !== savedModuleId));
      
      showTemporaryMessage("Module deleted successfully!");
      
      // Refresh saved modules
      const getResponse = await fetch(`http://localhost:8080/api/students/${studentId}/modules`);
      if (getResponse.ok) {
        const data = await getResponse.json();
        setSavedModules(data);
        
        // Update selected modules based on what's still saved
        if (Array.isArray(data)) {
          const moduleNames = data.map(sm => sm.module.name).filter(Boolean);
          setSelectedModules(moduleNames);
          
          // Also update in studentData
          setStudentData(prevData => ({
            ...prevData,
            selectedModules: moduleNames
          }));
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting module:', error);
      showTemporaryMessage("Error deleting module. Check console for details.");
      return false;
    }
  };
  
  // Delete all modules for a student
  const handleDeleteAllModules = async () => {
    // Map student names to IDs in the database
    const studentIdMap = {
      "Alice": 1,
      "Bob": 2,
      "Charlie": 3,
      "Dave": 4
    };
    const studentId = studentIdMap[selectedStudent];
    
    if (!studentId) {
      showTemporaryMessage("Error: Student ID not found.");
      return false;
    }
    
    try {
      if (savedModules.length === 0) {
        showTemporaryMessage("No modules to delete.");
        return false;
      }
      
      // Delete each module
      let successCount = 0;
      for (const module of savedModules) {
        const deleteResponse = await fetch(`http://localhost:8080/api/students/${studentId}/modules/${module.id}`, {
          method: 'DELETE',
        });
        
        if (deleteResponse.ok) {
          successCount++;
        }
      }
      
      // Clear selected modules and saved modules
      setSelectedModules([]);
      setSavedModules([]);
      
      // Update studentData to reflect no selected modules
      setStudentData(prevData => ({
        ...prevData,
        selectedModules: []
      }));
      
      showTemporaryMessage(`Deleted ${successCount} of ${savedModules.length} modules.`);
      return true;
    } catch (error) {
      console.error('Error deleting all modules:', error);
      showTemporaryMessage("Error deleting modules. Check console for details.");
      return false;
    }
  };
  
  // Submit grades
  const handleGradeSubmit = async () => {
    // Map student names to IDs in the database
    const studentIdMap = {
      "Alice": 1,
      "Bob": 2,
      "Charlie": 3,
      "Dave": 4
    };
    const studentId = studentIdMap[selectedStudent];

    // Use the selected modules if available, otherwise use default modules
    const modulesToSubmit = selectedModules && selectedModules.length > 0 
      ? selectedModules 
      : ["Module 1", "Module 2", "Module 3"];

    try {
      // Submit each module grade separately
      for (const moduleName of modulesToSubmit) {
        // Find the corresponding module ID
        const module = modulesWithIds.find(m => m.name === moduleName);
        
        if (!module) {
          console.error(`Module not found: ${moduleName}`);
          continue;
        }

        const letterGrade = moduleGrades[moduleName];
        
        if (!letterGrade) {
          console.warn(`No grade submitted for ${moduleName}`);
          continue;
        }

        // Prepare request body
        const requestBody = {
          studentId: studentId,
          moduleId: module.id,
          letterGrade: letterGrade
        };

        // Send grade to backend
        const response = await fetch('http://localhost:8080/api/grades', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          throw new Error(`Failed to submit grade for ${moduleName}: ${response.statusText}`);
        }
      }

      // Update the studentsData object with new grades
      studentsData[selectedStudent].letterGrades = {...moduleGrades};
      studentsData[selectedStudent].gradesSubmitted = true;
      
      // Convert letter grades to numeric for the chart
      const numericGrades = [];
      
      modulesToSubmit.forEach(module => {
        const letterGrade = moduleGrades[module];
        numericGrades.push(letterGrade ? letterGradeToNumeric[letterGrade] : 0);
      });
      
      studentsData[selectedStudent].grades = numericGrades;
      
      // Update the current student data state
      setStudentData({
        ...studentData,
        grades: numericGrades,
        letterGrades: {...moduleGrades},
        gradesSubmitted: true
      });
      
      setShowGradeModal(false);
      
      // Show confirmation message
      showTemporaryMessage("Grades have been successfully added.");
    } catch (error) {
      console.error('Error submitting grades:', error);
      showTemporaryMessage("Failed to submit grades. Please try again.");
    }
  };
  
  return (
    <div>
      <div className="header-container">
        <div className="role-switcher-container">
          <UserRoleSwitcher onRoleChange={handleRoleChange} />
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
              {Object.keys(studentsData).map(student => (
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
          
          {/* Pass the modulesList from API and the submit handler to ModuleSelection */}
          <div className="card module-card">
            <div className="module-card-header">
              <h3>Module Selection</h3>
              <div className="module-card-buttons">
                <button 
                  className="btn btn-primary"
                  onClick={handleModuleSubmit}
                >
                  Save Modules
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={handleDeleteAllModules}
                >
                  Delete All Modules
                </button>
              </div>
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
              />
            )}
          </div>
          
          <GoalsNeeds 
            studentData={studentData}
            selectedGoals={selectedGoals}
            setSelectedGoals={setSelectedGoals}
            selectedNeeds={selectedNeeds}
            setSelectedNeeds={setSelectedNeeds}
            showTemporaryMessage={showTemporaryMessage}
            needsChartLabels={needsChartLabels}
            needsChartData={needsChartData}
            setNeedsChartLabels={setNeedsChartLabels}
            setNeedsChartData={setNeedsChartData}
            setStudentData={setStudentData}
            selectedStudent={selectedStudent}
            userRole={userRole}
            setTutorNotification={setTutorNotification}
            setShowTutorNotification={setShowTutorNotification}
            selectedModules={selectedModules}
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
    </div>
  );
}

export default ProgressTracking;
