import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const StudentNeeds = ({ studentData, needsChartLabels = [], needsChartData = [] }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [goalSelections, setGoalSelections] = useState([]);
  const [needSelections, setNeedSelections] = useState([]);
  const [customComments, setCustomComments] = useState("");
  const [selectionSubmitted, setSelectionSubmitted] = useState(false);
  const [chartLabels, setChartLabels] = useState(needsChartLabels);
  const [chartData, setChartData] = useState(needsChartData);
  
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

  // Fetch student's goals and needs
  useEffect(() => {
    const fetchStudentGoalsNeeds = async () => {
      if (!studentData) return;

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
        
        // Fetch student's goals and needs
        const response = await fetch(`http://localhost:8080/api/students/${studentId}/goals-needs`);
        
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data) {
          // Process goals and needs
          const goals = [];
          const needs = [];
          let comments = "";
          
          if (Array.isArray(data)) {
            // Extract data from the API response
            data.forEach(item => {
              if (item.goalNeed) {
                if (item.goalNeed.type.toLowerCase() === 'goal') {
                  goals.push(item.goalNeed.description);
                } else if (item.goalNeed.type.toLowerCase() === 'need') {
                  needs.push(item.goalNeed.description);
                }
              }
              
              // Get custom comment if available
              if (item.customComment && item.customComment.trim() !== "") {
                comments = item.customComment;
              }
            });
          }
          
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
          }
        } else {
          // No selections found, fallback to props
          setGoalSelections(studentData.goalSelections || []);
          setNeedSelections(studentData.needSelections || []);
          setCustomComments(studentData.customComments || "");
          setSelectionSubmitted(studentData.selectionSubmitted || false);
        }
      } catch (err) {
        console.error("Error fetching student goals and needs:", err);
        setError(err.message);
        
        // Fallback to studentData props
        setGoalSelections(studentData.goalSelections || []);
        setNeedSelections(studentData.needSelections || []);
        setCustomComments(studentData.customComments || "");
        setSelectionSubmitted(studentData.selectionSubmitted || false);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchStudentGoalsNeeds();
  }, [studentData]);

  return (
    <div className="card">
      <h3>Student Needs</h3>
      {isLoading ? (
        <div className="loading-message">Loading student goals and needs...</div>
      ) : selectionSubmitted ? (
        <div className="student-needs-content">
          <ChartWrapper
            chartId="needsChart"
            chartType="pie"
            data={needsChartDataConfig}
            ariaLabel="Student needs chart"
          />
          
          {/* Display selected modules */}
          {studentData.selectedModules && studentData.selectedModules.length > 0 && (
            <div className="module-selection-section">
              <h4>Selected Modules</h4>
              <div className="selected-modules-list">
                {studentData.selectedModules.map((module, index) => (
                  <span key={index} className="selected-item">
                    {module}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Display goals */}
          {goalSelections && goalSelections.length > 0 && (
            <div className="goals-section">
              <h4>Selected Goals</h4>
              <div className="selected-goals-list">
                {goalSelections.map((goal, index) => (
                  <span key={index} className="selected-item">
                    {goal}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Display needs */}
          {needSelections && needSelections.length > 0 && (
            <div className="needs-section">
              <h4>Selected Needs</h4>
              <div className="selected-needs-list">
                {needSelections.map((need, index) => (
                  <span key={index} className="selected-item">
                    {need}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Display additional comments */}
          {customComments && customComments.trim() !== '' && (
            <div className="additional-comments">
              <h4>Additional Comments</h4>
              <p>{customComments}</p>
            </div>
          )}
        </div>
      ) : (
        <PlaceholderMessage
          icon="📋"
          title="No Student Selections"
          messages={[
            "The student has not selected their goals and needs.",
            "Pending student input."
          ]}
          className="needs-placeholder"
        />
      )}

      <style jsx>{`
        .loading-message {
          text-align: center;
          padding: 20px;
          background-color: #f9f9f9;
          border-radius: 5px;
          margin: 20px 0;
        }
      
        .student-needs-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .module-selection-section,
        .goals-section,
        .needs-section,
        .additional-comments {
          background-color: #f8f9fa;
          border-radius: 8px;
          padding: 1rem;
        }
        
        .module-selection-section h4,
        .goals-section h4,
        .needs-section h4,
        .additional-comments h4 {
          color: #2c3e50;
          margin-bottom: 0.75rem;
          font-size: 1rem;
          font-weight: 600;
        }
        
        .selected-modules-list,
        .selected-goals-list,
        .selected-needs-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        
        .selected-item {
          display: inline-block;
          background-color: #e8f4fd;
          color: #2980b9;
          border-radius: 4px;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
        
        .additional-comments p {
          white-space: pre-line;
          color: #555;
          line-height: 1.5;
          margin: 0;
        }
      `}</style>
    </div>
  );
};

export default StudentNeeds;