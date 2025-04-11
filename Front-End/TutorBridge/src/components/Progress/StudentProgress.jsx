import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import { letterGradeToNumeric } from "./GradeForm";

const StudentProgress = ({ studentData, selectedModules = [] }) => {
  const [showProgressDetails, setShowProgressDetails] = useState(false);
  const [moduleDetails, setModuleDetails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [gradesData, setGradesData] = useState({
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: '#3498db',
      borderColor: '#2980b9',
      borderWidth: 1
    }]
  });
  const [gradesAvailable, setGradesAvailable] = useState(false);
  const [studentGoalsNeeds, setStudentGoalsNeeds] = useState(null);
  const [goalSelections, setGoalSelections] = useState([]);
  const [needSelections, setNeedSelections] = useState([]);
  
  // Fetch module details from database when selected modules change
  useEffect(() => {
    const fetchModuleDetails = async () => {
      if (!selectedModules || selectedModules.length === 0) {
        setModuleDetails([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const studentIdMap = {
          "Alice": 1,
          "Bob": 2,
          "Charlie": 3
        };
        
        // If studentData includes a name property, use it, otherwise default to "Alice"
        const studentName = studentData?.name || Object.keys(studentIdMap)[0];
        const studentId = studentIdMap[studentName];
        
        if (!studentId) {
          throw new Error(`Student ID not found for: ${studentName}`);
        }

        // Fetch modules with progress for this student
        const response = await fetch(`http://localhost:8080/api/students/${studentId}/modules`);
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        
        if (Array.isArray(data)) {
          // Map the API data to match our component's expected format
          const details = selectedModules.map((moduleName) => {
            // Find the matching module from the API response
            const moduleData = data.find(m => m.module.name === moduleName);
            
            return {
              name: moduleName,
              progress: moduleData ? moduleData.progress : 0,
              description: moduleData?.module?.description || `Description for ${moduleName}`
            };
          });
          
          setModuleDetails(details);
        }
      } catch (err) {
        console.error("Error fetching module details:", err);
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
  }, [selectedModules, studentData]);
  
  // Fetch grades data when selected modules change
  useEffect(() => {
    const fetchGradesData = async () => {
      if (!selectedModules || selectedModules.length === 0) {
        // Reset grades data when no modules are selected
        setGradesData({
          labels: [],
          datasets: [{
            data: [],
            backgroundColor: '#3498db',
            borderColor: '#2980b9',
            borderWidth: 1
          }]
        });
        setGradesAvailable(false);
        return;
      }

      try {
        const studentIdMap = {
          "Alice": 1,
          "Bob": 2,
          "Charlie": 3
        };
        
        // If studentData includes a name property, use it, otherwise default to "Alice"
        const studentName = studentData?.name || Object.keys(studentIdMap)[0];
        const studentId = studentIdMap[studentName];
        
        if (!studentId) {
          throw new Error(`Student ID not found for: ${studentName}`);
        }

        // Fetch grades for this student
        const response = await fetch(`http://localhost:8080/api/students/${studentId}/grades`);
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const gradesResponse = await response.json();
        
        if (Array.isArray(gradesResponse) && gradesResponse.length > 0) {
          // Filter grades for selected modules only
          const filteredGrades = [];
          const moduleLabels = [];
          let foundAnyGrades = false;
          
          // For each selected module, find its corresponding grade
          for (const moduleName of selectedModules) {
            // Find the module ID first
            const moduleResponse = await fetch(`http://localhost:8080/api/modules?name=${encodeURIComponent(moduleName)}`);
            
            if (moduleResponse.ok) {
              const moduleInfo = await moduleResponse.json();
              
              if (moduleInfo && moduleInfo.length > 0) {
                const moduleId = moduleInfo[0].id;
                
                // Find the grade for this module
                const gradeEntry = gradesResponse.find(g => g.moduleId === moduleId);
                
                if (gradeEntry) {
                  // Convert letter grade to numeric value for chart
                  filteredGrades.push(letterGradeToNumeric[gradeEntry.letterGrade] || 0);
                  foundAnyGrades = true;
                } else {
                  filteredGrades.push(0); // No grade found
                }
                
                moduleLabels.push(moduleName);
              }
            }
          }
          
          // Update grades availability status
          setGradesAvailable(foundAnyGrades);
          
          // Update grades chart data
          setGradesData({
            labels: moduleLabels,
            datasets: [{
              data: filteredGrades,
              backgroundColor: '#3498db',
              borderColor: '#2980b9',
              borderWidth: 1
            }]
          });
        } else {
          // No grades found
          setGradesAvailable(false);
          
          // Set empty chart data
          setGradesData({
            labels: selectedModules,
            datasets: [{
              data: Array(selectedModules.length).fill(0),
              backgroundColor: '#3498db',
              borderColor: '#2980b9',
              borderWidth: 1
            }]
          });
        }
      } catch (err) {
        console.error("Error fetching grades data:", err);
        setGradesAvailable(false);
        
        // Fallback to any data we might have in the studentData prop
        if (studentData?.grades && studentData?.gradesSubmitted) {
          setGradesAvailable(true);
          setGradesData({
            labels: selectedModules,
            datasets: [{
              data: studentData.grades,
              backgroundColor: '#3498db',
              borderColor: '#2980b9',
              borderWidth: 1
            }]
          });
        } else {
          setGradesAvailable(false);
        }
      }
    };

    fetchGradesData();
  }, [selectedModules, studentData]);
  
  // Fetch student's goals and needs
  useEffect(() => {
    const fetchStudentGoalsNeeds = async () => {
      if (!selectedModules || selectedModules.length === 0) {
        return;
      }
      
      try {
        const studentIdMap = {
          "Alice": 1,
          "Bob": 2,
          "Charlie": 3
        };
        
        // If studentData includes a name property, use it, otherwise default to "Alice"
        const studentName = studentData?.name || Object.keys(studentIdMap)[0];
        const studentId = studentIdMap[studentName];
        
        if (!studentId) {
          throw new Error(`Student ID not found for: ${studentName}`);
        }
        
        // Fetch student's goals and needs
        const response = await fetch(`http://localhost:8080/api/students/${studentId}/goals-needs`);
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data) {
          setStudentGoalsNeeds(data);
          
          // Process goals and needs
          const goals = [];
          const needs = [];
          let customComment = "";
          
          if (Array.isArray(data)) {
            // Extract data from the API response
            data.forEach(item => {
              if (item.goalNeed) {
                if (item.goalNeed.type === 'goal') {
                  goals.push(item.goalNeed.description);
                } else if (item.goalNeed.type === 'need') {
                  needs.push(item.goalNeed.description);
                }
              }
              
              // Get custom comment if available
              if (item.customComment && item.customComment.trim() !== "") {
                customComment = item.customComment;
              }
            });
          }
          
          // Update state with the extracted data
          setGoalSelections(goals);
          setNeedSelections(needs);
        }
      } catch (err) {
        console.error("Error fetching student goals and needs:", err);
        
        // Fallback to studentData props if available
        if (studentData) {
          setGoalSelections(studentData.goalSelections || []);
          setNeedSelections(studentData.needSelections || []);
        }
      }
    };
    
    fetchStudentGoalsNeeds();
  }, [selectedModules, studentData]);

  // Grades chart configurations
  const gradeOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Grade (%)'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Module'
        }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const numericValue = context.raw || 0;
            const letterGrade = Object.keys(letterGradeToNumeric).find(
              key => letterGradeToNumeric[key] === numericValue
            ) || '';
            return `Grade: ${letterGrade} (${numericValue}%)`;
          }
        }
      }
    }
  };

  // Needs chart configurations
  const needsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          boxWidth: 12,
          padding: 15,
          font: {
            size: 12
          }
        }
      }
    }
  };

  // Use different colors based on the chart data
  const colorPalette = ['#3498db', '#2ecc71', '#9b59b6', '#e74c3c', '#f39c12', '#1abc9c', '#e67e22', '#34495e'];
  
  // Get custom comments from multiple sources
  const customComments = studentGoalsNeeds?.customComment || studentData?.customComments || "";
  const hasAdditionalComments = customComments && customComments.trim() !== "";
  
  // Check if we have goals or needs data
  const hasGoalsOrNeeds = goalSelections.length > 0 || needSelections.length > 0;
  
  // Prepare goals and needs data for chart
  const needsChartData = {
    labels: [...goalSelections, ...needSelections],
    datasets: [{ 
      data: hasGoalsOrNeeds 
        ? Array(goalSelections.length + needSelections.length).fill(100 / (goalSelections.length + needSelections.length))
        : [],
      backgroundColor: hasGoalsOrNeeds
        ? [...goalSelections, ...needSelections].map((_, index) => colorPalette[index % colorPalette.length])
        : []
    }]
  };
  
  return (
    <div className="card progress-card">
      <div className="progress-header">
        <h3>Student Progress</h3>
        <button 
          className="details-toggle" 
          onClick={() => setShowProgressDetails(!showProgressDetails)}
          aria-label={showProgressDetails ? "Hide details" : "Show details"}
        >
          {showProgressDetails ? "▲" : "▼"}
        </button>
      </div>
      
      {isLoading ? (
        <div className="loading-message">Loading student progress data...</div>
      ) : error ? (
        <div className="error-message">Error loading data: {error}</div>
      ) : selectedModules && selectedModules.length > 0 ? (
        <>
          {/* Module Cards Display */}
          <div className="modules-grid">
            {selectedModules.map((moduleName, index) => {
              // Find this module in our fetched details array
              const moduleData = moduleDetails.find(m => m.name === moduleName) || 
                              { progress: 0, description: `Description for ${moduleName}` };
                              
              return (
                <div key={index} className="module-card">
                  <h4 className="module-title">
                    Module {index + 1}
                    {index === 1 && <span className="module-highlight"></span>}
                  </h4>
                  <div className="module-score">
                    {moduleData.progress}
                  </div>
                  <div className="module-name">{moduleName}</div>
                  <div className="module-progress-container">
                    <div 
                      className="module-progress-bar" 
                      style={{ width: `${moduleData.progress}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="dashboard-grid">            
            {/* Grades Section */}
            <div className="dashboard-section">
              <h4>Module Grades</h4>
              {gradesAvailable || (studentData && studentData.gradesSubmitted) ? (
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
                <div className="placeholder-mini-message">
                  <div className="grades-icon">📊</div>
                  <p>Grades not available yet</p>
                  <p className="placeholder-mini-desc">No grades have been uploaded for this student.</p>
                </div>
              )}
            </div>
            
            {/* Goals and Needs Section */}
            <div className="dashboard-section">
              <h4>Goals & Needs</h4>
              {hasGoalsOrNeeds ? (
                <div className="needs-chart-container">
                  <ChartWrapper 
                    chartId="needsOverviewChart" 
                    chartType="pie"
                    data={needsChartData}
                    options={needsOptions}
                    ariaLabel="Student goals and needs chart"
                  />
                </div>
              ) : (
                <div className="placeholder-mini-message">
                  <div className="needs-icon">🎯</div>
                  <p>No goals or needs selected</p>
                  <p className="placeholder-mini-desc">Student has not set any goals or needs.</p>
                </div>
              )}
            </div>
            
            {/* Additional Comments Section */}
            {hasAdditionalComments && (
              <div className="dashboard-section additional-comments-dashboard">
                <h4>Student's Additional Comments</h4>
                <div className="comments-content">
                  {customComments}
                </div>
              </div>
            )}
          </div>
          
          {/* Details Section - shown when expanded */}
          {showProgressDetails && (
            <div className="progress-details-section">
              <h4>Module Progress Breakdown</h4>
              <div className="module-progress-list">
                {moduleDetails.map((module, index) => (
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
              
              {/* Display Goals and Needs if available */}
              <div className="selected-items-container">
                {goalSelections.length > 0 && (
                  <div className="selected-goals-section">
                    <h4>Selected Goals</h4>
                    <ul className="selected-items-list">
                      {goalSelections.map((goal, index) => (
                        <li key={index} className="selected-goal-item">{goal}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {needSelections.length > 0 && (
                  <div className="selected-needs-section">
                    <h4>Selected Needs</h4>
                    <ul className="selected-items-list">
                      {needSelections.map((need, index) => (
                        <li key={index} className="selected-need-item">{need}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {hasAdditionalComments && (
                  <div className="additional-comments-section">
                    <h4>Additional Comments</h4>
                    <div className="comments-content">
                      {customComments}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Tutor-specific section with recommendations */}
              <div className="action-recommendations">
                <h4>Recommended Actions</h4>
                <ul>
                  <li>Schedule a consultation with the student to discuss progress</li>
                  {moduleDetails.length > 0 && (
                    <li>Provide additional resources for {
                      moduleDetails.reduce((a, b) => a.progress < b.progress ? a : b).name
                    }</li>
                  )}
                  <li>Set up a group study session focusing on challenging areas</li>
                  {needSelections.length > 0 && (
                    <li>Address student's specific need: {needSelections[0]}</li>
                  )}
                </ul>
              </div>
            </div>
          )}
        </>
      ) : (
        // Placeholder message with professional text for tutors
        <div className="placeholder-message">
          <div className="calendar-icon">📊</div>
          <h4>Awaiting Module Selection</h4>
          <p>Student progress data will be displayed once module selections have been submitted. Please direct the student to complete their module selections to view progress analytics.</p>
        
        </div>
      )}
      
      <style jsx>{`
        .progress-card {
          margin-bottom: 20px;
          background-color: #fff;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        
        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-bottom: 1px solid #eee;
        }
        
        .progress-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
        }
        
        .details-toggle {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          color: #555;
        }
        
        .loading-message,
        .error-message {
          text-align: center;
          padding: 20px;
          background-color: #f9f9f9;
          border-radius: 5px;
          margin: 20px;
        }
        
        .error-message {
          color: #e74c3c;
          border: 1px solid #e74c3c;
        }
        
        /* Module Grid Layout */
        .modules-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          padding: 20px;
        }
        
        .module-card {
          position: relative;
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
        }
        
        .module-title {
          margin-top: 0;
          margin-bottom: 15px;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        
        .module-highlight {
          height: 2px;
          background-color: #3498db;
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 100%;
        }
        
        .module-score {
          font-size: 36px;
          font-weight: bold;
          margin-bottom: 10px;
          color: #2c3e50;
        }
        
        .module-name {
          color: #333;
          margin-bottom: 15px;
          font-size: 18px;
          font-weight: 500;
        }
        
        .module-progress-container {
          height: 8px;
          background-color: #e0e0e0;
          border-radius: 4px;
          overflow: hidden;
          margin-top: auto;
        }
        
        .module-progress-bar {
          height: 100%;
          background-color: #4CAF50;
          border-radius: 4px;
        }
        
        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          padding: 0 20px 20px 20px;
        }
        
        .dashboard-section {
          background-color: #fff;
          border-radius: 8px;
          padding: 15px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .dashboard-section h4 {
          margin-top: 0;
          margin-bottom: 15px;
          font-size: 16px;
          color: #333;
        }
        
        .grades-chart-container, 
        .needs-chart-container {
          height: 200px;
          position: relative;
        }
        
        .placeholder-mini-message {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 20px;
          background-color: #f9f9f9;
          border-radius: 6px;
        }
        
        .grades-icon, 
        .needs-icon,
        .calendar-icon {
          font-size: 32px;
          margin-bottom: 10px;
        }
        
        .placeholder-mini-message p {
          margin: 5px 0;
          font-size: 14px;
        }
        
        .placeholder-mini-desc {
          color: #666;
          font-size: 12px !important;
        }
        
        .progress-details-section {
          padding: 20px;
          background-color: #f9f9f9;
          border-radius: 8px;
          margin: 0 20px 20px 20px;
        }
        
        .module-progress-list {
          margin-bottom: 20px;
        }
        
        .module-progress-item {
          margin-bottom: 15px;
        }
        
        .module-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
        }
        
        .module-description {
          color: #666;
          font-size: 14px;
        }
        
        .module-progress-bar-container {
          height: 20px;
          background-color: #e0e0e0;
          border-radius: 10px;
          overflow: hidden;
          position: relative;
        }
        
        .module-progress-percentage {
          position: absolute;
          right: 10px;
          top: 0;
          line-height: 20px;
          font-size: 12px;
          font-weight: 500;
        }
        
        .selected-items-container {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 20px;
        }
        
        .selected-goals-section, 
        .selected-needs-section,
        .additional-comments-section {
          flex: 1;
          min-width: 250px;
          background-color: #f5f5f5;
          padding: 15px;
          border-radius: 8px;
        }
        
        .selected-goals-section h4, 
        .selected-needs-section h4,
        .additional-comments-section h4 {
          margin-top: 0;
          margin-bottom: 10px;
          font-size: 16px;
        }
        
        .selected-items-list {
          margin: 0;
          padding-left: 20px;
        }
        
        .selected-goal-item, 
        .selected-need-item {
          margin-bottom: 8px;
          font-size: 14px;
        }
        
        .action-recommendations h4 {
          margin-bottom: 10px;
        }
        
        .action-recommendations ul {
          margin: 0;
          padding-left: 20px;
        }
        
        .action-recommendations li {
          margin-bottom: 8px;
          font-size: 14px;
        }
        
        .placeholder-message {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          text-align: center;
          background-color: #f5f5f5;
          border-radius: 8px;
          margin: 15px;
        }
        
        .calendar-icon {
          font-size: 48px;
          margin-bottom: 15px;
        }
        
        .placeholder-message h4 {
          margin-bottom: 10px;
          font-size: 18px;
        }
        
        .placeholder-message p {
          color: #666;
          max-width: 500px;
          font-size: 14px;
        }
        
        .comments-content {
          padding: 10px;
          background-color: #ffffff;
          border-radius: 6px;
          border-left: 3px solid #3498db;
          font-style: italic;
          line-height: 1.5;
          white-space: pre-wrap;
        }
        
        .additional-comments-dashboard {
          grid-column: 1 / -1; /* Make it span all columns */
          margin-top: 10px;
        }
        
        .additional-comments-dashboard .comments-content {
          min-height: 50px;
          max-height: 150px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
};

export default StudentProgress;