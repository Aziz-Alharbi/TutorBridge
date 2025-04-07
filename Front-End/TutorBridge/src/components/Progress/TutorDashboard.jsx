import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";
import { letterGradeToNumeric } from "./GradeForm";

const TutorDashboard = ({ studentData, selectedModules }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [moduleRecommendations, setModuleRecommendations] = useState([]);
  const [error, setError] = useState(null);
  const [gradesData, setGradesData] = useState({
    labels: [],
    datasets: [{
      label: 'Grade %',
      data: [],
      backgroundColor: '#3498db',
      borderColor: '#2980b9',
      borderWidth: 1
    }]
  });
  const [gradesAvailable, setGradesAvailable] = useState(false);
  const [compactView, setCompactView] = useState(false);

  // Toggle compact view based on module count
  useEffect(() => {
    setCompactView(selectedModules && selectedModules.length > 2);
  }, [selectedModules]);

  // Fetch module recommendations based on selected modules
  useEffect(() => {
    const fetchModuleRecommendations = async () => {
      // Reset state
      setIsLoading(true);
      setError(null);
      setModuleRecommendations([]);

      // If no modules selected, exit early
      if (!selectedModules || selectedModules.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        // Prepare URL with module names
        const recommendationsUrl = new URL('http://localhost:8080/api/modules/recommendations');
        selectedModules.forEach(module => {
          recommendationsUrl.searchParams.append('moduleNames', module);
        });
        
        // Add timestamp to prevent caching
        recommendationsUrl.searchParams.append('_', Date.now());
        
        // Fetch recommendations
        const response = await fetch(recommendationsUrl.toString(), {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          mode: 'cors'
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch recommendations: ${response.statusText}`);
        }
        
        const recommendationsData = await response.json();
        
        // Transform recommendations into a format we can display
        const formattedRecommendations = recommendationsData.map((moduleRec, index) => ({
          moduleIndex: index,
          moduleName: moduleRec.moduleName,
          recommendations: moduleRec.recommendations || {}
        }));
        
        setModuleRecommendations(formattedRecommendations);
      } catch (err) {
        console.error('Error fetching module recommendations:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchModuleRecommendations();
  }, [selectedModules]);

  // Update grades data when studentData changes
  useEffect(() => {
    // Set default modules if none selected
    const modulesToUse = selectedModules && selectedModules.length > 0 
      ? selectedModules 
      : ["Module 1", "Module 2", "Module 3"];

    // Prepare grades data for chart
    const labels = [...modulesToUse];
    let gradeValues = [];
    let hasGrades = false;

    // If student has letter grades, convert them to numeric values
    if (studentData?.letterGrades && Object.keys(studentData.letterGrades).length > 0) {
      // Try to match grades to selected modules
      gradeValues = labels.map(moduleName => {
        const letterGrade = studentData.letterGrades[moduleName];
        return letterGrade ? letterGradeToNumeric[letterGrade] || 0 : 0;
      });
      hasGrades = gradeValues.some(grade => grade > 0);
    }
    // If no letter grades but numeric grades are available
    else if (studentData?.grades && studentData.grades.length > 0) {
      gradeValues = [...studentData.grades];
      // Trim to fit labels length
      if (gradeValues.length > labels.length) {
        gradeValues = gradeValues.slice(0, labels.length);
      }
      // Pad if necessary
      while (gradeValues.length < labels.length) {
        gradeValues.push(0);
      }
      hasGrades = gradeValues.some(grade => grade > 0);
    }

    // Always show chart if there are any grades or if grades have been submitted
    setGradesAvailable(hasGrades || studentData?.gradesSubmitted);
    
    // Create custom colors for the bars - this makes each module have a distinct color
    const backgroundColors = [
      'rgba(54, 162, 235, 0.8)',  // Blue
      'rgba(75, 192, 192, 0.8)',  // Teal
      'rgba(153, 102, 255, 0.8)'  // Purple
    ];
    
    setGradesData({
      labels,
      datasets: [{
        label: 'Grade %',
        data: gradeValues,
        backgroundColor: backgroundColors.slice(0, labels.length),
        borderColor: backgroundColors.map(color => color.replace('0.8', '1')),
        borderWidth: 1,
        borderRadius: 4
      }]
    });
    
  }, [studentData, selectedModules]);

  // If no student data is available, show placeholder
  if (!studentData) {
    return (
      <div className="tutor-dashboard">
        <div className="dashboard-header">
          <h3>Tutor Dashboard</h3>
        </div>
        <PlaceholderMessage
          icon="👤"
          title="No Student Selected"
          messages={[
            "Please select a student to view their dashboard.",
            "Student data will appear here."
          ]}
          className="dashboard-placeholder"
        />
      </div>
    );
  }

  // Loading state
  if (isLoading && selectedModules && selectedModules.length > 0) {
    return (
      <div className="tutor-dashboard">
        <div className="dashboard-header">
          <h3>Tutor Dashboard</h3>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading module recommendations...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="tutor-dashboard">
        <div className="dashboard-header">
          <h3>Tutor Dashboard</h3>
        </div>
        <div className="error-message">
          <div className="error-icon">⚠️</div>
          <p>Error loading recommendations: {error}</p>
        </div>
      </div>
    );
  }

  // Configure chart options
  const gradeOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(200, 200, 200, 0.2)'
        },
        ticks: {
          font: {
            size: 11
          }
        },
        title: {
          display: true,
          text: 'Grade (%)',
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          display: true,
          autoSkip: false
        },
        title: {
          display: true,
          text: 'Module',
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(50, 50, 50, 0.9)',
        padding: 10,
        titleFont: {
          size: 13
        },
        bodyFont: {
          size: 12
        },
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

  // Render module recommendations
  return (
    <div className="tutor-dashboard">
      <div className="dashboard-header">
        <h3>Tutor Dashboard</h3>
      </div>
      
      <div className={`dashboard-content ${compactView ? 'compact' : ''}`}>
        {/* Grades Section */}
        <section className="dashboard-section grades-section">
          <div className="section-header">
            <h4>Student Performance</h4>
          </div>
          {gradesAvailable ? (
            <div className="grades-chart-container">
              <ChartWrapper
                chartId="tutorGradesChart"
                chartType="bar"
                data={gradesData}
                options={gradeOptions}
                ariaLabel="Student grades chart"
              />
            </div>
          ) : (
            <div className="grades-placeholder">
              <div className="placeholder-icon">📊</div>
              <h5>No Grades Available</h5>
              <div className="placeholder-divider"></div>
              <p>Grades have not been submitted for this student.</p>
              <p className="placeholder-note">Use the 'Add Grades' button to record student performance.</p>
            </div>
          )}
        </section>
        
        {/* Module Recommendations Section */}
        <section className="dashboard-section recommendations-section">
          <div className="section-header">
            <h4>Module Recommendations</h4>
          </div>
          {moduleRecommendations.length > 0 ? (
            <div className={`module-recommendations modules-${moduleRecommendations.length}`}>
              {moduleRecommendations.map((moduleRec) => (
                <div key={moduleRec.moduleIndex} className="module-recommendation-card">
                  <div className="module-name">{moduleRec.moduleName}</div>
                  <div className="recommendation-content">
                    {Object.entries(moduleRec.recommendations).map(([type, recommendation], i) => (
                      <div key={type} className="recommendation-item">
                        <div className="recommendation-type">
                          <span className="recommendation-badge">{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                        </div>
                        <p>{recommendation.recommendation || 'No specific recommendation available.'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="recommendations-placeholder">
              <div className="placeholder-icon">📋</div>
              <h5>No Recommendations Available</h5>
              <div className="placeholder-divider"></div>
              <p>Recommendations will appear once valid modules are selected.</p>
              <p className="placeholder-note">Ensure modules are properly configured in the system.</p>
            </div>
          )}
        </section>
      </div>
      
      <style jsx>{`
        /* Base Dashboard Styles */
        .tutor-dashboard {
          background-color: #fff;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.08);
          overflow: hidden;
          margin-bottom: 20px;
        }
        
        .dashboard-header {
          padding: 16px 20px;
          background-color: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }
        
        .dashboard-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #2c3e50;
        }
        
        .dashboard-content {
          padding: 16px;
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        
        .dashboard-content.compact {
          grid-template-columns: 1fr 2fr;
        }
        
        @media (max-width: 992px) {
          .dashboard-content.compact {
            grid-template-columns: 1fr;
          }
        }
        
        /* Section Styles */
        .dashboard-section {
          background-color: #fff;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid #e9ecef;
          transition: all 0.3s ease;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .dashboard-section:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        
        .section-header {
          padding: 12px 16px;
          border-bottom: 1px solid #e9ecef;
          background-color: #f8f9fa;
          position: relative;
        }
        
        .section-header h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: #343a40;
          position: relative;
          padding-left: 10px;
        }
        
        .section-header h4:before {
          content: '';
          position: absolute;
          left: 0;
          top: 2px;
          bottom: 2px;
          width: 3px;
          background-color: #5f85db;
          border-radius: 3px;
        }
        
        /* Module Recommendations */
        .module-recommendations {
          display: grid;
          gap: 16px;
          padding: 16px;
          flex: 1;
        }
        
        .modules-1 {
          grid-template-columns: 1fr;
        }
        
        .modules-2 {
          grid-template-columns: repeat(2, 1fr);
        }
        
        .modules-3 {
          grid-template-columns: repeat(3, 1fr);
        }
        
        @media (max-width: 1200px) {
          .modules-3 {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        
        @media (max-width: 768px) {
          .modules-2, .modules-3 {
            grid-template-columns: 1fr;
          }
        }
        
        .module-recommendation-card {
          background-color: #fff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          border: 1px solid #e9ecef;
        }
        
        .module-name {
          padding: 10px 12px;
          border-bottom: 1px solid #e9ecef;
          font-weight: 600;
          font-size: 14px;
          color: #343a40;
          background-color: #f8f9fa;
        }
        
        .recommendation-content {
          padding: 0;
          flex: 1;
        }
        
        .recommendation-item {
          padding: 12px;
          border-bottom: 1px solid #f1f3f5;
        }
        
        .recommendation-item:last-child {
          border-bottom: none;
        }
        
        .recommendation-type {
          margin-bottom: 6px;
        }
        
        .recommendation-badge {
          display: inline-block;
          padding: 2px 8px;
          font-size: 11px;
          font-weight: 600;
          color: #fff;
          background-color: #5f85db;
          border-radius: 12px;
        }
        
        .recommendation-item p {
          margin: 0;
          font-size: 13px;
          line-height: 1.4;
          color: #495057;
        }
        
        /* Grades Chart */
        .grades-chart-container {
          height: 220px;
          padding: 16px;
          flex: 1;
        }
        
        /* Placeholder Styles */
        .grades-placeholder,
        .recommendations-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          text-align: center;
          height: 100%;
          min-height: 220px;
          background-color: #f8f9fa;
        }
        
        .placeholder-icon {
          font-size: 36px;
          color: #adb5bd;
          margin-bottom: 15px;
        }
        
        .grades-placeholder h5,
        .recommendations-placeholder h5 {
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
        .recommendations-placeholder p {
          font-size: 14px;
          color: #6c757d;
          margin: 0 0 4px;
          max-width: 260px;
        }
        
        .placeholder-note {
          font-style: italic;
          font-size: 13px !important;
          color: #868e96 !important;
          margin-top: 12px !important;
        }
        
        /* Loading State */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          text-align: center;
        }
        
        .loading-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(95, 133, 219, 0.2);
          border-left-color: #5f85db;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        /* Error State */
        .error-message {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          margin: 16px;
          text-align: center;
          background-color: #fff5f5;
          border-radius: 8px;
          border: 1px solid #ffc9c9;
          color: #e03131;
        }
        
        .error-icon {
          font-size: 24px;
          margin-bottom: 10px;
        }
      `}</style>
    </div>
  );
};

export default TutorDashboard;