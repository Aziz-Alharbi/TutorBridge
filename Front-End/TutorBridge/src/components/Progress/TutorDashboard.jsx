import React, { useState, useEffect } from "react";
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";
import { letterGradeToNumeric } from "./GradeForm";
import axios from "axios";
import GradesCard from "./GradesCard";

const TutorDashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [moduleRecommendations, setModuleRecommendations] = useState([]);
  const [error, setError] = useState(null);
  const [selectedModules, setSelectedModules] = useState([]);
  const [gradesData, setGradesData] = useState({
    labels: [],
    datasets: [
      {
        label: "Grade %",
        data: [],
        backgroundColor: "rgba(255, 164, 92, 0.8)",
        borderColor: "rgba(255, 164, 92, 1)",
        borderWidth: 1,
      },
    ],
  });
  const [gradesAvailable, setGradesAvailable] = useState(false);
  const [compactView, setCompactView] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [rawGradesData, setRawGradesData] = useState(null);

  // API base URL
  const API_BASE_URL = "http://localhost:8080/api";

  // Toggle compact view based on module count
  useEffect(() => {
    console.log("this is totordashboardPage");
    console.log(localStorage.getItem("selectedStudent"));
  }, []);

  // Fetch student ID from localStorage and get student data
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const studentId = localStorage.getItem("selectedStudentId");
        if (!studentId) {
          setError("No student selected");
          setIsLoading(false);
          return;
        }

        // Fetch student modules
        const modulesResponse = await fetch(
          `${API_BASE_URL}/student-modules/student/${studentId}`
        );
        if (!modulesResponse.ok) {
          throw new Error("Failed to fetch student modules");
        }
        const modulesData = await modulesResponse.json();

        // Transform modules data to include module name and id
        const transformedModules = modulesData.map((item) => ({
          id: item.module.id,
          name: item.module.name,
          progress: item.progress,
        }));
        setSelectedModules(transformedModules);

        // Fetch recommendations for each module
        const recommendationsPromises = modulesData.map(async (item) => {
          const recResponse = await fetch(
            `${API_BASE_URL}/modules/${item.module.id}/recommendations`
          );
          if (!recResponse.ok) {
            throw new Error(
              `Failed to fetch recommendations for module ${item.module.id}`
            );
          }
          const recommendations = await recResponse.json();
          return {
            moduleId: recommendations.moduleId,
            moduleName: recommendations.moduleName,
            recommendations: recommendations.recommendations,
          };
        });

        // Fetch student grades
        try {
          const gradesResponse = await axios.get(
            `${API_BASE_URL}/grades/student/${studentId}`
          );

          if (gradesResponse.data && Array.isArray(gradesResponse.data)) {
            // Store raw grades data
            setRawGradesData(gradesResponse.data);

            // Extract module names and create mapping from module IDs to names
            const moduleIdToName = {};
            transformedModules.forEach((module) => {
              moduleIdToName[module.id] = module.name;
            });

            // Process grades data
            const moduleNames = [];
            const numericGrades = [];

            gradesResponse.data.forEach((grade) => {
              // Get module name from the mapping
              const moduleName =
                moduleIdToName[grade.moduleId] || `Module ${grade.moduleId}`;
              moduleNames.push(moduleName);

              // Convert letter grade to numeric value
              let numericGrade = 0;
              const letterGrade = grade.letterGrade;
              if (letterGrade === "A*") numericGrade = 95;
              else if (letterGrade === "A+") numericGrade = 90;
              else if (letterGrade === "A") numericGrade = 85;
              else if (letterGrade === "B") numericGrade = 75;
              else if (letterGrade === "C") numericGrade = 65;
              else if (letterGrade === "D") numericGrade = 55;
              else if (letterGrade === "F") numericGrade = 45;

              numericGrades.push(numericGrade);
            });

            // Set grades available flag
            setGradesAvailable(numericGrades.length > 0);

            // Update grades chart data
            setGradesData({
              labels: moduleNames,
              datasets: [
                {
                  label: "Grade %",
                  data: numericGrades,
                  backgroundColor: "rgba(255, 164, 92, 0.8)",
                  borderColor: "rgba(255, 164, 92, 1)",
                  borderWidth: 1,
                  borderRadius: 2,
                },
              ],
            });
          }
        } catch (gradesError) {
          console.error("Error fetching grades:", gradesError);
          // Continue with recommendations even if grades fetch fails
        }

        const recommendations = await Promise.all(recommendationsPromises);
        setModuleRecommendations(recommendations);
        setIsDataLoaded(true);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [API_BASE_URL]);

  // Loading state
  if (isLoading || !isDataLoaded) {
    return (
      <div className="tutor-dashboard">
        <div className="dashboard-header">
          <h3>Tutor Dashboard</h3>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading module data...</p>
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
          color: "rgba(200, 200, 200, 0.2)",
        },
        ticks: {
          font: {
            size: 11,
          },
          stepSize: 20,
        },
        title: {
          display: true,
          text: "Grade (%)",
          font: {
            size: 12,
            weight: "bold",
          },
          padding: {
            bottom: 10,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
            weight: "bold",
          },
          color: "#666",
          display: true,
          autoSkip: false,
        },
        title: {
          display: true,
          text: "Module",
          font: {
            size: 12,
            weight: "bold",
          },
          padding: {
            top: 10,
          },
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(50, 50, 50, 0.9)",
        padding: 10,
        titleFont: {
          size: 13,
        },
        bodyFont: {
          size: 12,
        },
        callbacks: {
          label: function (context) {
            const numericValue = context.raw || 0;
            let letterGrade = "";
            if (numericValue >= 90) letterGrade = "A+";
            else if (numericValue >= 85) letterGrade = "A";
            else if (numericValue >= 75) letterGrade = "B";
            else if (numericValue >= 65) letterGrade = "C";
            else if (numericValue >= 55) letterGrade = "D";
            else letterGrade = "F";

            return `Grade: ${letterGrade} (${numericValue}%)`;
          },
        },
      },
    },
  };

  // Render module recommendations
  return (
    <div className="tutor-dashboard">
      <div className="dashboard-header">
        <h3>Tutor Dashboard</h3>
      </div>

      <div className={`dashboard-content ${compactView ? "compact" : ""}`}>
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
              <p className="placeholder-note">
                Use the &apos;Add Grades&apos; button to record student
                performance.
              </p>
            </div>
          )}
        </section>

        {/* GradesCard Component */}
        <section className="dashboard-section gradescard-section">
          <GradesCard
            studentId={localStorage.getItem("selectedStudentId")}
            selectedModules={selectedModules.map((module) => module.name)}
          />
        </section>

        {/* Raw Grades Data (if available) */}
        {rawGradesData && rawGradesData.length > 0 && (
          <section className="dashboard-section raw-grades-section">
            <div className="section-header">
              <h4>Grade Details</h4>
            </div>
            <div className="grades-data-container">
              <table className="grades-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Module ID</th>
                    <th>Grade</th>
                    <th>Passing</th>
                  </tr>
                </thead>
                <tbody>
                  {rawGradesData.map((grade) => (
                    <tr key={grade.id}>
                      <td>{grade.id}</td>
                      <td>{grade.moduleId}</td>
                      <td
                        className={`grade-${grade.letterGrade
                          ?.replace("*", "-star")
                          .replace("+", "-plus")}`}
                      >
                        {grade.letterGrade}
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            grade.isPassing ? "passing" : "failing"
                          }`}
                        >
                          {grade.isPassing ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Module Recommendations Section */}
        <section className="dashboard-section recommendations-section">
          <div className="section-header">
            <h4>Module Recommendations</h4>
          </div>
          {moduleRecommendations.length > 0 ? (
            <div
              className={`module-recommendations modules-${moduleRecommendations.length}`}
            >
              {moduleRecommendations.map((moduleRec) => (
                <div
                  key={moduleRec.moduleId}
                  className="module-recommendation-card"
                >
                  <div className="module-name">{moduleRec.moduleName}</div>
                  <div className="recommendation-content">
                    {moduleRec.recommendations.map((rec) => (
                      <div key={rec.id} className="recommendation-item">
                        <div className="recommendation-type">
                          <span className="recommendation-badge">
                            Type {rec.type_id}
                          </span>
                        </div>
                        <div className="recommendation-details">
                          <p className="recommendation-text">
                            {rec.recommendation}
                          </p>
                          <p className="recommendation-action">
                            <strong>Action: </strong>
                            {rec.action}
                          </p>
                        </div>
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
              <p>
                Recommendations will appear once valid modules are selected.
              </p>
              <p className="placeholder-note">
                Ensure modules are properly configured in the system.
              </p>
            </div>
          )}
        </section>
      </div>

      <style jsx>{`
        /* Base Dashboard Styles */
        .tutor-dashboard {
          background-color: #fff;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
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
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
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
          content: "";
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
          .modules-2,
          .modules-3 {
            grid-template-columns: 1fr;
          }
        }

        .module-recommendation-card {
          background-color: #fff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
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

        .recommendation-details {
          margin-top: 8px;
        }

        .recommendation-text {
          margin: 0 0 8px 0;
          font-size: 13px;
          line-height: 1.4;
          color: #495057;
        }

        .recommendation-action {
          margin: 0;
          font-size: 12px;
          line-height: 1.4;
          color: #6c757d;
          font-style: italic;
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
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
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

        /* Raw Grades Table Styles */
        .grades-data-container {
          overflow-x: auto;
          padding: 16px;
        }

        .grades-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .grades-table th {
          background-color: #f1f5f9;
          padding: 10px;
          text-align: left;
          font-weight: 600;
          color: #475569;
          border-bottom: 2px solid #e2e8f0;
        }

        .grades-table td {
          padding: 10px;
          border-bottom: 1px solid #e2e8f0;
        }

        .grade-A-star {
          color: #10b981;
          font-weight: 700;
        }

        .grade-A-plus {
          color: #10b981;
          font-weight: 700;
        }

        .grade-A {
          color: #10b981;
        }

        .grade-B {
          color: #3b82f6;
        }

        .grade-C {
          color: #6366f1;
        }

        .grade-D {
          color: #f59e0b;
        }

        .grade-F {
          color: #ef4444;
        }

        .status-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .status-badge.passing {
          background-color: #d1fae5;
          color: #047857;
        }

        .status-badge.failing {
          background-color: #fee2e2;
          color: #b91c1c;
        }
      `}</style>
    </div>
  );
};

export default TutorDashboard;