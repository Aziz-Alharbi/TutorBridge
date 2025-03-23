import React, { useEffect, useState, useRef } from 'react';
import Chart from 'chart.js/auto';
import UserRoleSwitcher from "../Search/UserRoleSwitcher";
import './Progress.css';

// Extended student data with grades as letter grades
const studentsData = {
  Alice: {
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
};

// Reset all students' gradesSubmitted to false to test placeholder
Object.keys(studentsData).forEach(student => {
  studentsData[student].gradesSubmitted = false;
});

// Goals and needs options
const goalsOptions = [
  "Excel in Specific Courses",
  "Thesis or Dissertation Support",
  "Research Skills",
  "Prepare for Graduate Exams",
  "Acquire Practical Skills",
  "Networking and Career Advice"
];

const needsOptions = [
  "Advanced Understanding",
  "Project Assistance",
  "Flexible and Responsive Scheduling",
  "Specialization",
  "Critical Thinking and Analysis",
  "Mentorship"
];

// Mapping letter grades to numeric values for chart display
const letterGradeToNumeric = {
  "A*": 97, "A+": 93, "A": 90, "A-": 87,
  "B+": 83, "B": 80, "B-": 77,
  "C+": 73, "C": 70, "C-": 67,
  "D+": 63, "D": 60, "D-": 57,
  "E+": 53, "E": 50, "E-": 47,
  "F": 40
};

const allGrades = ["A*", "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "E+", "E", "E-", "F"];

function ProgressTracking() {
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "student");
  const [selectedStudent, setSelectedStudent] = useState("Alice");
  const [studentData, setStudentData] = useState(studentsData["Alice"]);
  const [selectedModules, setSelectedModules] = useState([]);
  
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
  
  // State for tutor dashboard
  const [showDashboardDetails, setShowDashboardDetails] = useState(false);
  const [showTutorNotification, setShowTutorNotification] = useState(false);
  const [tutorNotification, setTutorNotification] = useState("");
  
  // New states for enhanced progress overview
  const [showProgressDetails, setShowProgressDetails] = useState(false);
  const [selectedProgressModule, setSelectedProgressModule] = useState(null);
  const [progressViewMode, setProgressViewMode] = useState('individual');
  const [progressFilterCriteria, setProgressFilterCriteria] = useState('all');
  const progressChartRef = useRef(null);

  const handleModuleSelection = (event) => {
    const selectedModule = event.target.value;
    if (selectedModule === "") return;
    
    if (selectedModules.includes(selectedModule)) {
      setSelectedModules((prevModules) =>
        prevModules.filter((module) => module !== selectedModule)
      );
    } else if (selectedModules.length < 3) {
      setSelectedModules((prevModules) => [...prevModules, selectedModule]);
    } else {
      showTemporaryMessage("You can only select up to 3 modules.");
    }
  };
  
  const validateModules = () => {
    if (selectedModules.length < 3) {
      showTemporaryMessage("Please enter all of the modules");
      return false;
    }
    return true;
  };
  
  // Goals selection handler
  const handleGoalSelection = (event) => {
    const selectedGoal = event.target.value;
    if (selectedGoal === "") return;
    
    if (selectedGoals.includes(selectedGoal)) {
      // Remove if already selected
      setSelectedGoals(prev => prev.filter(goal => goal !== selectedGoal));
    } else if (selectedGoals.length < 2) {
      // Add if less than 2 are selected
      setSelectedGoals(prev => [...prev, selectedGoal]);
    } else {
      // Show error message if already 2 selected
      showTemporaryMessage("You can only pick 2 goals and 2 needs.");
    }
  };
  
  // Needs selection handler
  const handleNeedSelection = (event) => {
    const selectedNeed = event.target.value;
    if (selectedNeed === "") return;
    
    if (selectedNeeds.includes(selectedNeed)) {
      // Remove if already selected
      setSelectedNeeds(prev => prev.filter(need => need !== selectedNeed));
    } else if (selectedNeeds.length < 2) {
      // Add if less than 2 are selected
      setSelectedNeeds(prev => [...prev, selectedNeed]);
    } else {
      // Show error message if already 2 selected
      showTemporaryMessage("You can only pick 2 goals and 2 needs.");
    }
  };
  
  // Submit goals and needs
  const handleSubmitGoalsNeeds = () => {
    if (selectedGoals.length === 0 || selectedNeeds.length === 0) {
      showTemporaryMessage("Please fill in the chart.");
      return;
    }
    
    // Update student data
    studentsData[selectedStudent].goalSelections = [...selectedGoals];
    studentsData[selectedStudent].needSelections = [...selectedNeeds];
    studentsData[selectedStudent].selectionSubmitted = true;
    
    // Update chart data
    const newNeedsLabels = [...selectedGoals, ...selectedNeeds];
    const newNeedsData = Array(newNeedsLabels.length).fill(100 / newNeedsLabels.length);
    
    setNeedsChartLabels(newNeedsLabels);
    setNeedsChartData(newNeedsData);
    
    // Update student data state
    setStudentData({
      ...studentData,
      goalSelections: [...selectedGoals],
      needSelections: [...selectedNeeds],
      selectionSubmitted: true,
      needs: newNeedsData
    });
    
    // Show confirmation message
    showTemporaryMessage("Thank you! Your selections have been sent to your tutor.");
    
    // Show notification on tutor dashboard if in tutor mode
    if (userRole === "tutor") {
      setTutorNotification(`${selectedStudent} has updated their goals and needs.`);
      setShowTutorNotification(true);
      
      // Hide notification after 5 seconds
      setTimeout(() => {
        setShowTutorNotification(false);
      }, 5000);
    }
  };

  // Handle submit in module selection card
  const handleModuleSubmit = () => {
    if (!validateModules()) {
      return;
    }
    
    // Update student data or perform other actions
    showTemporaryMessage("Modules selection saved!");
  };
  
  // Display temporary message
  const showTemporaryMessage = (msg) => {
    setMessage(msg);
    setShowMessage(true);
    setTimeout(() => {
      setShowMessage(false);
    }, 3000);
  };
  
  // Update student data when selected student changes
  useEffect(() => {
    setStudentData(studentsData[selectedStudent]);
    // Update module grades based on selected student's data
    if (studentsData[selectedStudent].letterGrades) {
      setModuleGrades({
        "Module 1": studentsData[selectedStudent].letterGrades["Module 1"] || "",
        "Module 2": studentsData[selectedStudent].letterGrades["Module 2"] || "",
        "Module 3": studentsData[selectedStudent].letterGrades["Module 3"] || ""
      });
    } else {
      setModuleGrades({
        "Module 1": "",
        "Module 2": "",
        "Module 3": ""
      });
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

    // Reset progress details state
    setShowProgressDetails(false);
    setSelectedProgressModule(null);
    
    // Reset selected modules
    setSelectedModules([]);
  }, [selectedStudent]);
  
  // Handle grade change in modal
  const handleGradeChange = (module, grade) => {
    setModuleGrades(prev => ({
      ...prev,
      [module]: grade
    }));
  };
  
  // Submit grades
  const handleGradeSubmit = () => {
    // Update the studentsData object with new grades
    studentsData[selectedStudent].letterGrades = {...moduleGrades};
    studentsData[selectedStudent].gradesSubmitted = true;
    
    // Convert letter grades to numeric for the chart
    const numericGrades = [
      moduleGrades["Module 1"] ? letterGradeToNumeric[moduleGrades["Module 1"]] : 0,
      moduleGrades["Module 2"] ? letterGradeToNumeric[moduleGrades["Module 2"]] : 0,
      moduleGrades["Module 3"] ? letterGradeToNumeric[moduleGrades["Module 3"]] : 0
    ];
    studentsData[selectedStudent].grades = numericGrades;
    
    // Update the current student data state
    setStudentData({
      ...studentData,
      grades: numericGrades,
      letterGrades: {...moduleGrades},
      gradesSubmitted: true
    });
    setShowGradeModal(false);
  };
  
  // Toggle dashboard details
  const toggleDashboardDetails = () => {
    setShowDashboardDetails(prev => !prev);
  };

  // New handler for progress chart click
  const handleProgressChartClick = (event) => {
    if (!progressChartRef.current) return;
    
    const chart = progressChartRef.current;
    const elements = chart.getElementsAtEventForMode(
      event.nativeEvent,
      'nearest',
      { intersect: true },
      false
    );
    
    if (elements.length > 0) {
      const index = elements[0].index;
      // If clicking on "Completed" segment, show details
      if (index === 0) {
        setShowProgressDetails(true);
      }
    }
  };

  // Filter module details based on criteria (for tutor view)
  const getFilteredModules = () => {
    if (!studentData.moduleDetails) return [];
    
    switch(progressFilterCriteria) {
      case 'low':
        return studentData.moduleDetails.filter(mod => mod.progress < 50);
      case 'medium':
        return studentData.moduleDetails.filter(mod => mod.progress >= 50 && mod.progress < 75);
      case 'high':
        return studentData.moduleDetails.filter(mod => mod.progress >= 75);
      default:
        return studentData.moduleDetails;
    }
  };
  
  useEffect(() => {
    const setupChart = (canvasId, chartType, chartData, chartOptions, chartRef = null) => {
      const ctx = document.getElementById(canvasId)?.getContext('2d');
      if (!ctx) return;
      
      const chart = new Chart(ctx, {
        type: chartType,
        data: chartData,
        options: chartOptions || {},
      });
      
      if (chartRef) {
        chartRef.current = chart;
      }
      
      return chart;
    };
    
    let progressChart, gradesChart, moduleSelectionChart, needsChart, trackerChart;
    
    if (document.getElementById('progressChart')) {
      // Enhanced progress chart with better tooltips and animations
      const progressOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.raw || 0;
                return `${label}: ${value}%`;
              }
            }
          },
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              padding: 15,
              font: {
                size: 12
              }
            }
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true
        }
      };
      
      progressChart = setupChart('progressChart', 'doughnut', {
        labels: ['Completed', 'Remaining'],
        datasets: [{ 
          data: studentData.progress, 
          backgroundColor: ['#4CAF50', '#f44336'],
          hoverBackgroundColor: ['#3d8b40', '#e53935']
        }]
      }, progressOptions, progressChartRef);
    }
    
    if (document.getElementById('gradesChart') && studentData.gradesSubmitted) {
      gradesChart = setupChart('gradesChart', 'bar', {
        labels: ['Module 1', 'Module 2', 'Module 3'],
        datasets: [{
          label: 'Grade %',
          data: studentData.grades,
          backgroundColor: ['#2196f3', '#00bcd4', '#009688']
        }]
      }, {
        scales: {
          y: {
            beginAtZero: true,
            max: 100
          }
        }
      });
    }
    
    if (document.getElementById('moduleSelectionChart') && selectedModules.length > 0) {
      moduleSelectionChart = setupChart('moduleSelectionChart', 'polarArea', {
        labels: selectedModules,
        datasets: [{ 
          data: selectedModules.map(() => Math.floor(Math.random() * 100)), 
          backgroundColor: ['#ff6384', '#36a2eb', '#cc65fe'] 
        }]
      });
    }
    
    if (document.getElementById('needsChart')) {
      // Use different colors based on the chart data
      const colorPalette = ['#3498db', '#2ecc71', '#9b59b6', '#e74c3c', '#f39c12', '#1abc9c', '#e67e22', '#34495e'];
      const backgroundColors = needsChartLabels.map((_, index) => colorPalette[index % colorPalette.length]);
      
      needsChart = setupChart('needsChart', 'pie', {
        labels: needsChartLabels,
        datasets: [{ 
          data: needsChartData, 
          backgroundColor: backgroundColors
        }]
      });
    }
    
    if (document.getElementById('trackerChart')) {
      trackerChart = setupChart('trackerChart', 'line', {
        labels: ['Week 1', 'Week 2', 'Week 3'],
        datasets: [{ 
          label: 'Engagement Score', 
          data: studentData.tracker, 
          borderColor: '#ff6384', 
          backgroundColor: 'rgba(255,99,132,0.2)', 
          fill: true 
        }]
      });
    }
    
    return () => {
      if (progressChart) progressChart.destroy();
      if (gradesChart) gradesChart.destroy();
      if (moduleSelectionChart) moduleSelectionChart.destroy();
      if (needsChart) needsChart.destroy();
      if (trackerChart) trackerChart.destroy();
    };
  }, [userRole, studentData, selectedModules, needsChartLabels, needsChartData, progressFilterCriteria, progressViewMode]);
  
  return (
    <div>
      <div className="header-container">
        <div className="role-switcher-container">
          <UserRoleSwitcher onRoleChange={setUserRole} />
          <span className="role-label">{userRole === "tutor" ? "Tutor View" : "Student View"}</span>
        </div>
        
        {/* Tutor Page: Select Student Dropdown */}
        {userRole === "tutor" && (
          <div className="select-student-container">
            <label htmlFor="student-select" className="select-label">Student:</label>
            <select
              id="student-select"
              className="select-student-dropdown"
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
            >
              <option value="Alice">Alice</option>
              <option value="Bob">Bob</option>
              <option value="Charlie">Charlie</option>
            </select>
          </div>
        )}
        
        <div className="right-buttons">
          {/* Module dropdown moved to the module card */}
          {/* Add Grades button for tutors */}
          {userRole === "tutor" && (
            <button
              className="btn btn-primary"
              onClick={() => setShowGradeModal(true)}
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
          {/* Enhanced Student Progress Overview Card */}
          <div className="card progress-card">
            <div className="progress-header">
              <h3>Progress Overview</h3>
              <button 
                className="details-toggle" 
                onClick={() => setShowProgressDetails(!showProgressDetails)}
                aria-label={showProgressDetails ? "Hide details" : "Show details"}
              >
                {showProgressDetails ? "▲" : "▼"}
              </button>
            </div>
            
            <div className="progress-chart-container">
              <canvas 
                id="progressChart" 
                onClick={handleProgressChartClick} 
                aria-label="Course progress chart"
                role="img"
                tabIndex="0"
              ></canvas>
              
              <div className="completion-indicator">
                <span className="completion-percentage">{studentData.progress[0]}%</span>
                <span className="completion-label">Complete</span>
              </div>
            </div>
            
            {showProgressDetails && (
              <div className="progress-details-section">
                <h4>Module Progress</h4>
                <div className="module-progress-list">
                  {studentData.moduleDetails && studentData.moduleDetails.map((module, index) => (
                    <div key={index} className="module-progress-item">
                      <div className="module-info">
                        <span className="module-name">{module.name}</span>
                        <span className="module-description">{module.description}</span>
                      </div>
                      <div className="module-progress-bar-container" tabIndex="0" aria-label={`${module.name} progress: ${module.progress}%`}>
                        <div 
                          className="module-progress-bar" 
                          style={{ width: `${module.progress}%` }}
                        ></div>
                        <span className="module-progress-percentage">{module.progress}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="progress-tips">
                  <h4>Tips to improve your progress</h4>
                  <ul>
                    <li>Complete the upcoming assignment for {studentData.moduleDetails && studentData.moduleDetails.reduce((a, b) => a.progress < b.progress ? a : b).name}</li>
                    <li>Review the feedback from your previous assignments</li>
                    <li>Schedule a consultation with your tutor for areas where you need more support</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
          
          <div className="card">
            <h3>Grades</h3>
            {studentData.gradesSubmitted ? (
              <canvas id="gradesChart"></canvas>
            ) : (
              <div className="placeholder-message grades-placeholder">
                <div className="placeholder-content">
                  <div className="placeholder-icon">📊</div>
                  <h4>Grades Not Available Yet</h4>
                  <p>Your tutor has not uploaded your grades.</p>
                  <p>Please check back later or contact your tutor.</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Modified Module Selection Card */}
          <div className="card module-card">
            <div className="module-card-header">
              <h3>Module Selection</h3>
            </div>
            
            <div className="module-selection-controls">
              <select 
                className="module-dropdown"
                onChange={handleModuleSelection}
                value=""
                aria-label="Select a module"
              >
                <option value="" disabled>📚 Select Module</option>
                {["Advanced Clinical Practice", "Aerospace Engineering", "Anthropology", "Art Psychotherapy",
                  "Arts and Health", "Biomedical Sciences", "Business School", "Chemical Engineering",
                  "Civil Engineering", "Clinical Education", "Computer Science", "Creative Writing",
                  "Criminology", "Design School", "Digital Media", "Economics and Finance",
                  "Education", "Education-pgce", "Electronic and Electrical Engineering", "English",
                  "Environmental Sciences", "Film Studies", "Games Design", "Geography", "Global Challenges",
                  "History", "Journalism", "Law", "Life Sciences", "Mathematics",
                  "Mechanical and Automotive Engineering", "Media and Communications", "Medicine",
                  "Musculoskeletal Ultrasound", "Music", "Nursing", "Occupational Therapy",
                  "Physician Associate", "Physiotherapy", "Politics and International Relations",
                  "Psychology", "Public Health and Health Promotion", "Social Work", "Sociology",
                  "Sport, Health and Exercise Sciences", "Theatre"].map((module, index) => (
                  <option key={index} value={module}>{module}</option>
                ))}
              </select>
              
              <div className="modules-counter">
                {selectedModules.length} of 3 selected
              </div>
            </div>
            
            {selectedModules.length > 0 ? (
              <div className="module-selection-content">
                <div className="selected-items">
                  {selectedModules.map((module, index) => (
                    <span key={index} className="selected-item">
                      {module}
                      <button 
                        onClick={() => setSelectedModules(prev => prev.filter(m => m !== module))}
                        className="remove-item-btn"
                        aria-label={`Remove ${module}`}
                      >×</button>
                    </span>
                  ))}
                </div>
                <div className="module-chart-container">
                  <canvas id="moduleSelectionChart"></canvas>
                  <button 
                    className="btn btn-primary module-select-button"
                    onClick={handleModuleSubmit}
                  >
                    Save Modules
                  </button>
                </div>
              </div>
            ) : (
              <div className="placeholder-message module-placeholder">
                <div className="placeholder-content">
                  <div className="placeholder-icon">📚</div>
                  <h4>Please Select Your Modules</h4>
                  <p>Use the dropdown menu above to select up to 3 modules.</p>
                  <p>Your module selections will appear here.</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="card">
            <h3>Goals and Needs</h3>
            <div className="goals-needs-controls">
              <div className="dropdown-container">
                <select 
                  className="goals-dropdown" 
                  value="" 
                  onChange={handleGoalSelection}
                >
                  <option value="" disabled>Select Goal (max 2)</option>
                  {goalsOptions.map((goal, index) => (
                    <option 
                      key={index} 
                      value={goal}
                      disabled={selectedGoals.includes(goal)}
                    >
                      {goal} {selectedGoals.includes(goal) ? '(Selected)' : ''}
                    </option>
                  ))}
                </select>
                <div className="selected-items">
                  {selectedGoals.map((goal, index) => (
                    <span key={index} className="selected-item">
                      {goal}
                      <button onClick={() => setSelectedGoals(prev => prev.filter(g => g !== goal))}>×</button>
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="dropdown-container">
                <select 
                  className="needs-dropdown" 
                  value="" 
                  onChange={handleNeedSelection}
                >
                  <option value="" disabled>Select Need (max 2)</option>
                  {needsOptions.map((need, index) => (
                    <option 
                      key={index} 
                      value={need}
                      disabled={selectedNeeds.includes(need)}
                    >
                      {need} {selectedNeeds.includes(need) ? '(Selected)' : ''}
                    </option>
                  ))}
                </select>
                <div className="selected-items">
                  {selectedNeeds.map((need, index) => (
                    <span key={index} className="selected-item">
                      {need}
                      <button onClick={() => setSelectedNeeds(prev => prev.filter(n => n !== need))}>×</button>
                    </span>
                  ))}
                </div>
              </div>
              
              <button 
                className="submit-goals-needs" 
                onClick={handleSubmitGoalsNeeds}
              >
                Submit
              </button>
            </div>
            
            {selectedGoals.length === 0 && selectedNeeds.length === 0 && !studentData.selectionSubmitted ? (
              <div className="placeholder-message needs-placeholder">
                <div className="placeholder-content">
                  <div className="placeholder-icon">🎯</div>
                  <h4>Please Select your goals and needs</h4>
                  <p>Use the dropdown menus above to select up to 2 goals and 2 needs.</p>
                </div>
              </div>
            ) : (
              <canvas id="needsChart"></canvas>
            )}
          </div>
        </div>
      ) : (
        <div className="content">
          <div 
            className="card dashboard-card" 
            onClick={toggleDashboardDetails}
            style={{ cursor: 'pointer' }}
          >
            <h3>Tutor Dashboard Stats</h3>
            {showDashboardDetails ? (
              <div className="dashboard-details">
                <div className="dashboard-stats">
                  <div className="stat-item">
                    <h4>Students Requiring Attention</h4>
                    <p>2 students are falling behind on deadlines</p>
                    <ul>
                      <li>Charlie: Missed 2 submissions</li>
                      <li>Bob: Late on 1 submission</li>
                    </ul>
                  </div>
                  <div className="stat-item">
                    <h4>Grade Distribution</h4>
                    <p>Average grade: B-</p>
                    <p>Passing rate: 87%</p>
                    <div className="grade-distribution">
                      <span>A: 15%</span>
                      <span>B: 40%</span>
                      <span>C: 32%</span>
                      <span>D: 10%</span>
                      <span>F: 3%</span>
                    </div>
                  </div>
                  <div className="stat-item">
                    <h4>Upcoming Deadlines</h4>
                    <p>3 assignments due this week:</p>
                    <ul>
                      <li>Module 1 Essay (Due: Fri)</li>
                      <li>Module 2 Project (Due: Thu)</li>
                      <li>Module 3 Presentation (Due: Mon)</li>
                    </ul>
                    <p>1 exam scheduled next week (Wed 10 AM)</p>
                  </div>
                </div>
                <p className="click-hint">(Click to collapse)</p>
              </div>
            ) : (
              <div className="dashboard-collapsed">
                <p>Click to view detailed dashboard information</p>
                <div className="dashboard-preview">
                  <span>2 students need attention</span> • 
                  <span>3 assignments due this week</span> • 
                  <span>87% passing rate</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Enhanced Tutor Progress Overview Card */}
          <div className="card progress-card">
            <div className="progress-header">
              <h3>Student Progress</h3>
              <div className="tutor-progress-controls">
                <select 
                  className="progress-view-select"
                  value={progressViewMode}
                  onChange={(e) => setProgressViewMode(e.target.value)}
                  aria-label="Select progress view mode"
                >
                  <option value="individual">Individual Progress</option>
                  <option value="comparison">Class Comparison</option>
                </select>
                
                <select 
                  className="progress-filter-select"
                  value={progressFilterCriteria}
                  onChange={(e) => setProgressFilterCriteria(e.target.value)}
                  aria-label="Filter progress by completion level"
                >
                  <option value="all">All Modules</option>
                  <option value="low">Low Completion (50%)</option>
                  <option value="medium">Medium Completion (50-75%)</option>
                  <option value="high">High Completion (75%)</option>
                </select>
                
                <button 
                  className="details-toggle" 
                  onClick={() => setShowProgressDetails(!showProgressDetails)}
                  aria-label={showProgressDetails ? "Hide details" : "Show details"}
                >
                  {showProgressDetails ? "▲" : "▼"}
                </button>
              </div>
            </div>
            
            <div className="progress-chart-container">
              <canvas 
                id="progressChart" 
                onClick={handleProgressChartClick}
                aria-label="Student progress chart"
                role="img"
                tabIndex="0"
              ></canvas>
              
              <div className="completion-indicator">
                <span className="completion-percentage">{studentData.progress[0]}%</span>
                <span className="completion-label">Complete</span>
              </div>
            </div>
            
            {showProgressDetails && (
              <div className="progress-details-section">
                <h4>Module Progress Breakdown</h4>
                <div className="module-progress-list">
                  {getFilteredModules().length > 0 ? (
                    getFilteredModules().map((module, index) => (
                      <div key={index} className="module-progress-item">
                        <div className="module-info">
                          <span className="module-name">{module.name}</span>
                          <span className="module-description">{module.description}</span>
                        </div>
                        <div className="module-progress-bar-container" tabIndex="0" aria-label={`${module.name} progress: ${module.progress}%`}>
                          <div 
                            className="module-progress-bar" 
                            style={{ width: `${module.progress}%` }}
                          ></div>
                          <span className="module-progress-percentage">{module.progress}%</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-modules-message">No modules match the selected filter criteria.</p>
                  )}
                </div>
                
                <div className="action-recommendations">
                  <h4>Recommended Actions</h4>
                  <ul>
                    <li>Schedule a consultation with {selectedStudent} to discuss progress</li>
                    <li>Provide additional resources for {studentData.moduleDetails && 
                      studentData.moduleDetails.reduce((a, b) => a.progress < b.progress ? a : b).name}</li>
                    <li>Set up a group study session focusing on challenging areas</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
          
          <div className="card">
            <h3>Student Needs</h3>
            {studentData.selectionSubmitted ? (
              <canvas id="needsChart"></canvas>
            ) : (
              <div className="placeholder-message needs-placeholder">
                <div className="placeholder-content">
                  <div className="placeholder-icon">📋</div>
                  <h4>No Student Selections</h4>
                  <p>The student has not selected their goals and needs.</p>
                  <p>Pending student input.</p>
                </div>
              </div>
            )}
          </div>
          <div className="card"><h3>Student Tracker</h3><canvas id="trackerChart"></canvas></div>
        </div>
      )}
      
      {/* Grade Input Modal */}
      {showGradeModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Add Grades for {selectedStudent}</h2>
            <div className="grade-form">
              {["Module 1", "Module 2", "Module 3"].map(module => (
                <div key={module} className="grade-input-row">
                  <label htmlFor={`grade-${module}`}>{module}:</label>
                  <select
                    id={`grade-${module}`}
                    value={moduleGrades[module]}
                    onChange={(e) => handleGradeChange(module, e.target.value)}
                  >
                    <option value="">Select Grade</option>
                    {allGrades.map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div className="modal-buttons">
              <button onClick={() => setShowGradeModal(false)}>Cancel</button>
              <button
                onClick={handleGradeSubmit}
                className="btn btn-primary"
              >
                Submit Grades
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProgressTracking;

