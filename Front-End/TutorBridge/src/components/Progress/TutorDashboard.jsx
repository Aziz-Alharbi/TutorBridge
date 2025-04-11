import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";
import GradesCard from "./GradesCard";
import { letterGradeToNumeric } from "./GradeForm";


const TutorDashboard = ({ studentData, selectedModules }) => {
  const [showDashboardDetails, setShowDashboardDetails] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasData, setHasData] = useState(false);
  const [modulePerformance, setModulePerformance] = useState(null);
  const [moduleData, setModuleData] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});
  const [moduleRecommendationsData, setModuleRecommendationsData] = useState([]);
  
  useEffect(() => {
    if (!studentData) return;
    
    console.log("TutorDashboard received props:", { 
      studentData, 
      selectedModulesFromProps: selectedModules 
    });
    
    const effectiveSelectedModules = selectedModules || 
                                    studentData?.selectedModules || 
                                    (studentData?.moduleDetails ? studentData.moduleDetails.map(m => m.name) : []);
    
    if (effectiveSelectedModules && effectiveSelectedModules.length > 0) {
      setHasData(true);
      setShowDashboardDetails(true);
    }
    
    const fetchData = async () => {
      if (!studentData) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        // Map student names to IDs
        const studentIdMap = {
          "Alice": 1, "Bob": 2, "Charlie": 3
        };
        
        const studentName = studentData?.name || Object.keys(studentIdMap)[0];
        const studentId = studentIdMap[studentName];
        
        if (!studentId) {
          throw new Error(`Student ID not found for: ${studentName}`);
        }
        
        // Fetch module data
        const moduleResponse = await fetch(`http://localhost:8080/api/students/${studentId}/modules`);
        
        if (moduleResponse.ok) {
          const moduleData = await moduleResponse.json();
          
          if (Array.isArray(moduleData) && moduleData.length > 0) {
            setModuleData(moduleData);
            
            // Prepare chart data
            const labels = moduleData.map(item => item.module.name);
            const data = moduleData.map(item => item.progress || 0);
            
            setModulePerformance({
              labels,
              datasets: [{
                data,
                backgroundColor: '#3498db',
                borderColor: '#2980b9',
                borderWidth: 1
              }]
            });
            
            setHasData(true);
          }
        }
        
        // Fetch recommendations for modules from API
        if (effectiveSelectedModules && effectiveSelectedModules.length > 0) {
          try {
            // Create URL with query parameters for multiple modules
            const recommendationsUrl = new URL('http://localhost:8080/api/modules/recommendations');
            effectiveSelectedModules.forEach(module => {
              recommendationsUrl.searchParams.append('moduleNames', module);
            });
            
            const recommendationsResponse = await fetch(recommendationsUrl);
            
            if (recommendationsResponse.ok) {
              const recommendationsData = await recommendationsResponse.json();
              
              // Transform API response to match the component's expected format
              const formattedRecommendations = recommendationsData.map((moduleRec, index) => {
                return {
                  moduleIndex: index,
                  moduleName: moduleRec.moduleName,
                  recommendations: moduleRec.recommendations
                };
              });
              
              setModuleRecommendationsData(formattedRecommendations);
            } else {
              console.error("Error fetching recommendations:", recommendationsResponse.statusText);
            }
          } catch (recError) {
            console.error("Error fetching module recommendations:", recError);
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [studentData, selectedModules]);
  
  const toggleDashboardDetails = () => {
    setShowDashboardDetails(prev => !prev);
  };

  // Toggle module expansion
  const toggleModule = (moduleIndex) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleIndex]: !prev[moduleIndex]
    }));
  };
  
  // Generate report handler
  const handleGenerateReport = () => {
    alert("Generating comprehensive report for " + (studentData?.name || "student"));
  };

  // Render placeholder if not expanded or no data
  if (!showDashboardDetails || (isLoading && !hasData)) {
    return (
      <div className="card dashboard-card">
        <div className="dashboard-header" onClick={toggleDashboardDetails}>
          <h3>Tutor Dashboard</h3>
          <button className="toggle-btn">
            {showDashboardDetails ? "▲" : "▼"}
          </button>
        </div>
        <PlaceholderMessage
          icon="📊"
          title="Tutor Dashboard Will Update Soon"
          messages={[
            "Dashboard will show data once students have submitted their module selections.",
            "Direct your students to complete their module selections to view their progress."
          ]}
          className="dashboard-placeholder"
        />
      </div>
    );
  }
  
  // If we have data, show the dashboard content
  if (hasData) {
    return (
      <div className="card dashboard-card">
        <div className="dashboard-header" onClick={toggleDashboardDetails}>
          <h3>Tutor Dashboard</h3>
          <button className="toggle-btn">
            {showDashboardDetails ? "▲" : "▼"}
          </button>
        </div>
        
        <div className="dashboard-details">
          {isLoading ? (
            <div className="loading-message">Loading dashboard data...</div>
          ) : error ? (
            <div className="error-message">Error loading data: {error}</div>
          ) : (
            <>
              {/* Module-Specific Recommendations Section */}
              {moduleRecommendationsData.length > 0 ? (
                <section className="dashboard-section recommendations-section">
                  <h4>Module-Specific Recommendations</h4>
                  <div className="module-recommendations compact">
                    {moduleRecommendationsData.map((moduleRec) => (
                      <div key={moduleRec.moduleIndex} className="module-recommendation-card">
                        <div 
                          className="module-header" 
                          onClick={() => toggleModule(moduleRec.moduleIndex)}
                        >
                          <h5 className="module-name">{moduleRec.moduleName}</h5>
                          <span className="expand-icon">
                            {expandedModules[moduleRec.moduleIndex] ? "▼" : "►"}
                          </span>
                        </div>
                        
                        {expandedModules[moduleRec.moduleIndex] && (
                          <div className="recommendation-details">
                            {Object.entries(moduleRec.recommendations).map(([type, data]) => (
                              <div key={type} className="recommendation-category">
                                <h6>{type}</h6>
                                <p>{data.recommendation}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ) : (
                <PlaceholderMessage
                  icon="📋"
                  title="No Module Selections Available"
                  messages={[
                    "Recommendations will appear once student selects their modules.",
                    "Encourage your student to complete their module selections."
                  ]}
                  className="recommendations-placeholder"
                />
              )}
              
              {/* Module Performance Section */}
              <section className="dashboard-section performance-section">
                <h4>Module Performance</h4>
                {studentData?.gradesSubmitted ? (
                  <GradesCard 
                    studentData={studentData} 
                    selectedModules={selectedModules || 
                      studentData?.selectedModules || 
                      (studentData?.moduleDetails ? studentData.moduleDetails.map(m => m.name) : [])}
                  />
                ) : (
                  <div className="grades-placeholder-message">
                    <p>Grade information will appear once you've submitted grades.</p>
                    <button className="btn btn-primary btn-sm">Add Grades</button>
                  </div>
                )}
              </section>

              {/* Report Generation Section */}
              <section className="dashboard-section report-section">
                <div className="report-header">
                  <h4>Generate Performance Reports</h4>
                  <button className="report-btn" onClick={handleGenerateReport}>
                    Create Report
                  </button>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    );
  }
  
  // Fallback placeholder if no data yet
  return (
    <div className="card dashboard-card">
      <div className="dashboard-header" onClick={toggleDashboardDetails}>
        <h3>Tutor Dashboard</h3>
        <button className="toggle-btn">
          {showDashboardDetails ? "▲" : "▼"}
        </button>
      </div>
      <PlaceholderMessage
        icon="📊"
        title="Tutor Dashboard Will Update Soon"
        messages={[
          "Dashboard will show data once students have submitted their module selections."
        ]}
        className="dashboard-placeholder"
      />
     
    </div>
   
  );
};

export default TutorDashboard;