import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const StudentNeeds = ({ studentData, needsChartLabels = [], needsChartData = [], goalsNeedsUpdate }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [goalSelections, setGoalSelections] = useState([]);
  const [needSelections, setNeedSelections] = useState([]);
  const [customComments, setCustomComments] = useState("");
  const [selectionSubmitted, setSelectionSubmitted] = useState(false);
  const [chartLabels, setChartLabels] = useState(needsChartLabels);
  const [chartData, setChartData] = useState(needsChartData);
  const [deleteInProgress, setDeleteInProgress] = useState(false);
  
  // Constants
  const API_BASE_URL = 'http://localhost:8080';
  
  // Use different colors based on the chart data
  const colorPalette = ['#3498db', '#2ecc71', '#9b59b6', '#e74c3c', '#f39c12', '#1abc9c', '#e67e22', '#34495e'];
  const backgroundColors = chartLabels.map((_, index) => colorPalette[index % colorPalette.length]);
  
  // Chart data configuration
  const needsChartDataConfig = {
    labels: chartLabels,
    datasets: [{
      data: chartData,
      backgroundColor: backgroundColors
    }]
  };

  // Process updates from GoalsNeeds component
  useEffect(() => {
    if (goalsNeedsUpdate) {
      console.log("Received goals and needs update:", goalsNeedsUpdate);
      
      // Handle deletion operation
      if (goalsNeedsUpdate.deleted) {
        console.log("Processing deletion update from GoalsNeeds component");
        // Clear all data in StudentNeeds when GoalsNeeds data is deleted
        setGoalSelections([]);
        setNeedSelections([]);
        setCustomComments('');
        setSelectionSubmitted(false);
        setChartLabels(needsChartLabels);
        setChartData(needsChartData);
        return;
      }
      
      // Update selections from GoalsNeeds component for regular updates
      if (goalsNeedsUpdate.goals) setGoalSelections(goalsNeedsUpdate.goals);
      if (goalsNeedsUpdate.needs) setNeedSelections(goalsNeedsUpdate.needs);
      if (goalsNeedsUpdate.customComments !== undefined) setCustomComments(goalsNeedsUpdate.customComments);
      
      // Update selection status
      setSelectionSubmitted(!!goalsNeedsUpdate.hasData);
      
      // Update chart data if there are selections
      if (goalsNeedsUpdate.goals || goalsNeedsUpdate.needs) {
        const newLabels = [...(goalsNeedsUpdate.goals || []), ...(goalsNeedsUpdate.needs || [])];
        if (newLabels.length > 0) {
          setChartLabels(newLabels);
          setChartData(Array(newLabels.length).fill(100 / newLabels.length));
        } else {
          // If no goals or needs were found, use the original chart data
          setChartLabels(needsChartLabels);
          setChartData(needsChartData);
        }
      }
    }
  }, [goalsNeedsUpdate, needsChartLabels, needsChartData]);

  // Fetch student's goals and needs
  useEffect(() => {
    const fetchStudentGoalsNeeds = async () => {
      if (!studentData || deleteInProgress) return;

      setIsLoading(true);
      setError(null);

      try {
        const studentIdMap = {
          "Alice": 1,
          "Bob": 2,
          "Charlie": 3,
          "Dave": 4
        };
        
        // If studentData includes a name property, use it, otherwise default to "Alice"
        const studentName = studentData?.name || Object.keys(studentIdMap)[0];
        const studentId = studentIdMap[studentName];
        
        if (!studentId) {
          throw new Error(`Student ID not found for: ${studentName}`);
        }
        
        console.log(`Fetching goals and needs for student: ${studentName} (ID: ${studentId})`);
        
        // Fetch student's goals and needs
        const response = await fetch(`${API_BASE_URL}/api/students/${studentId}/goals-needs?_=${Date.now()}`, {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          mode: 'cors'
        });
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        console.log("Received student goals and needs data:", data);
        
        if (data && Array.isArray(data) && data.length > 0) {
          // Process goals and needs
          const goals = [];
          const needs = [];
          let comments = "";
          
          // Extract data from the API response
          data.forEach(item => {
            if (item.goalNeed) {
              // If goalNeed is present, extract its type and description
              if (item.goalNeed.type && item.goalNeed.type.toLowerCase() === 'goal') {
                goals.push(item.goalNeed.description || item.goalNeed.name || "Goal");
              } else if (item.goalNeed.type && item.goalNeed.type.toLowerCase() === 'need') {
                needs.push(item.goalNeed.description || item.goalNeed.name || "Need");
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
          setSelectionSubmitted(goals.length > 0 || needs.length > 0 || comments.trim() !== "");
          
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
        } else {
          // No selections found, fallback to props
          setGoalSelections(studentData.goalSelections || []);
          setNeedSelections(studentData.needSelections || []);
          setCustomComments(studentData.customComments || "");
          setSelectionSubmitted(studentData.selectionSubmitted || false);
          
          // Use the original chart data
          setChartLabels(needsChartLabels);
          setChartData(needsChartData);
        }
      } catch (err) {
        console.error("Error fetching student goals and needs:", err);
        setError(err.message);
        
        // Fallback to studentData props
        setGoalSelections(studentData.goalSelections || []);
        setNeedSelections(studentData.needSelections || []);
        setCustomComments(studentData.customComments || "");
        setSelectionSubmitted(studentData.selectionSubmitted || false);
        
        // Use the original chart data
        setChartLabels(needsChartLabels);
        setChartData(needsChartData);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchStudentGoalsNeeds();
  }, [studentData, needsChartLabels, needsChartData, deleteInProgress]);

  return (
    <div className="card student-needs-card">
      <div className="header-container">
        <h3 className="title">Student Needs</h3>
      </div>
      
      {isLoading ? (
        <div className="loading-message">Loading student goals and needs...</div>
      ) : error ? (
        <div className="error-message">Error loading student goals and needs: {error}</div>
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
              chartId="needsChart"
              chartType="pie"
              data={needsChartDataConfig}
              ariaLabel="Student needs chart"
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
          {studentData.selectedModules && studentData.selectedModules.length > 0 && (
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
          {customComments && customComments.trim() !== '' && (
            <div className="comments-section">
              <h4 className="section-title">Additional Comments</h4>
              <p className="comments-text">{customComments}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="needs-placeholder">
          <div className="placeholder-icon">📋</div>
          <h2 className="placeholder-title">No Student Selections</h2>
          <p className="placeholder-text">
            The student has not selected their goals and needs.
          </p>
          <p className="placeholder-text">
            Pending student input.
          </p>
        </div>
      )}

      <style jsx>{`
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
        
        .loading-message, .error-message {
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
      `}</style>
    </div>
  );
};

export default StudentNeeds;