import React, { useState, useEffect, useRef, useCallback } from 'react';
import ChartWrapper from "./ChartWrapper";
import { letterGradeToNumeric } from "./GradeForm";

const GradesCard = ({ studentData, selectedModules, studentId }) => {
  // States for chart data
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [{
      label: 'Grade %',
      data: [],
      backgroundColor: ['#2196f3', '#00bcd4', '#009688'],
      borderColor: ['#1e88e5', '#00acc1', '#00897b'],
      borderWidth: 1
    }]
  });
  
  // API controllers for cancellable requests
  const apiControllers = useRef({});
  
  // Student ID mapping for direct backend calls
  const studentIdMap = {
    "Alice": 1,
    "Bob": 2,
    "Charlie": 3,
    "Dave": 4
  };
  
  // Get student ID for API calls
  const getStudentId = () => {
    if (studentId) return studentId;
    return studentData?.name ? studentIdMap[studentData.name] : 1;
  };
  
  // Fetch API with cancel support - identical to ProgressOverview
  const fetchAPI = useCallback(async (url, options = {}) => {
    // Cancel previous request for this endpoint if it exists
    if (apiControllers.current[url]) {
      apiControllers.current[url].abort();
    }
    
    // Create a new controller for this request
    const controller = new AbortController();
    apiControllers.current[url] = controller;
    
    try {
      // Add signal to request options
      const response = await fetch(url, {
        ...options,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          ...(options.headers || {})
        },
        mode: 'cors',
        signal: controller.signal
      });
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (err) {
      // Ignore abort errors as they are expected when cancelling
      if (err.name !== 'AbortError') {
        console.error('API fetch error:', err);
      }
    } finally {
      // Clean up controller reference
      delete apiControllers.current[url];
    }
  }, []);
  
  // Cache for module info 
  const [moduleInfoCache, setModuleInfoCache] = useState({});
  
  // Cache module info for later lookup
  const cacheModuleInfo = useCallback((moduleInfo) => {
    if (moduleInfo && moduleInfo.id && moduleInfo.name) {
      setModuleInfoCache(prev => ({
        ...prev,
        [moduleInfo.name]: moduleInfo
      }));
    }
  }, []);
  
  // Get module ID from cache or API
  const getModuleIds = useCallback(async (moduleNames) => {
    const result = {};
    const modulesToFetch = [];
    
    // Check cache first
    for (const name of moduleNames) {
      if (moduleInfoCache[name]) {
        result[name] = moduleInfoCache[name].id;
      } else {
        modulesToFetch.push(name);
      }
    }
    
    // Only fetch what's not in cache
    if (modulesToFetch.length > 0) {
      try {
        // Use a single API call to get all modules
        const allModules = await fetchAPI(`http://localhost:8080/api/modules?_=${Date.now()}`);
        
        if (Array.isArray(allModules)) {
          // Update cache and result with all modules
          for (const module of allModules) {
            cacheModuleInfo(module);
            
            // If this is one of the modules we're looking for, add to result
            if (modulesToFetch.includes(module.name)) {
              result[module.name] = module.id;
            }
          }
        }
      } catch (err) {
        console.error("Error fetching modules:", err);
      }
    }
    
    return result;
  }, [fetchAPI, moduleInfoCache, cacheModuleInfo]);
  
  // Fetch grades directly from backend API - identical to ProgressOverview
  const fetchGradesData = useCallback(async () => {
    if (!selectedModules || selectedModules.length === 0) {
      return;
    }
    
    const currentStudentId = getStudentId();
    if (!currentStudentId) return;

    try {
      console.log("GradesCard: Fetching grades from backend for student", currentStudentId);
      
      // 1. Fetch all grades in a single request
      const gradesResponse = await fetchAPI(`http://localhost:8080/api/grades/student/${currentStudentId}?_=${Date.now()}`);
      
      // 2. Get all module IDs in a single optimized request or from cache
      const moduleIdMap = await getModuleIds(selectedModules);
      
      if (Array.isArray(gradesResponse) && gradesResponse.length > 0 && Object.keys(moduleIdMap).length > 0) {
        console.log("GradesCard: Received grades from backend:", gradesResponse);
        console.log("GradesCard: Module ID map:", moduleIdMap);
        
        // Process grades for all modules at once
        const numericGrades = [];
        const moduleLabels = [];
        const letterGradeMap = {};
        
        for (const moduleName of selectedModules) {
          const moduleId = moduleIdMap[moduleName];
          
          if (moduleId) {
            // Find the grade for this module
            const gradeEntry = gradesResponse.find(g => g.moduleId === moduleId);
            
            if (gradeEntry && gradeEntry.letterGrade) {
              // Convert letter grade to numeric value for chart
              const numericValue = letterGradeToNumeric[gradeEntry.letterGrade] || 0;
              numericGrades.push(numericValue);
              letterGradeMap[moduleName] = gradeEntry.letterGrade;
            } else {
              numericGrades.push(0);
              letterGradeMap[moduleName] = '';
            }
            
            moduleLabels.push(moduleName);
          } else {
            // Module ID not found
            numericGrades.push(0);
            moduleLabels.push(moduleName);
            letterGradeMap[moduleName] = '';
          }
        }
        
        console.log("GradesCard: Processed data", {
          moduleLabels,
          numericGrades,
          letterGradeMap
        });
        
        // Update chart data
        setChartData({
          labels: moduleLabels,
          datasets: [{
            label: 'Grade %',
            data: numericGrades,
            backgroundColor: ['#2196f3', '#00bcd4', '#009688'].slice(0, moduleLabels.length),
            borderColor: ['#1e88e5', '#00acc1', '#00897b'].slice(0, moduleLabels.length),
            borderWidth: 1
          }]
        });
      } else {
        console.log("GradesCard: No grades found or module mapping failed");
        // Use data from props as fallback
        setChartData({
          labels: selectedModules,
          datasets: [{
            label: 'Grade %',
            data: studentData?.grades || selectedModules.map(() => 0),
            backgroundColor: ['#2196f3', '#00bcd4', '#009688'].slice(0, selectedModules.length),
            borderColor: ['#1e88e5', '#00acc1', '#00897b'].slice(0, selectedModules.length),
            borderWidth: 1
          }]
        });
      }
    } catch (err) {
      console.error("Error fetching grades data:", err);
      // Use data from props as fallback
      setChartData({
        labels: selectedModules,
        datasets: [{
          label: 'Grade %',
          data: studentData?.grades || selectedModules.map(() => 0),
          backgroundColor: ['#2196f3', '#00bcd4', '#009688'].slice(0, selectedModules.length),
          borderColor: ['#1e88e5', '#00acc1', '#00897b'].slice(0, selectedModules.length),
          borderWidth: 1
        }]
      });
    }
  }, [fetchAPI, getModuleIds, selectedModules, studentData]);

  // Fetch data when component mounts or dependencies change
  useEffect(() => {
    // Try to fetch from API directly 
    fetchGradesData();
    
    // Cleanup function to cancel pending requests
    return () => {
      Object.values(apiControllers.current).forEach(controller => {
        controller.abort();
      });
    };
  }, [fetchGradesData]);
  
  // Chart options
  const chartOptions = {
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
          }
        }
      }
    },
    plugins: {
      legend: {
        display: false
      }
    }
  };

  // Always show chart
  return (
    <div className="card">
      <h3>Grades</h3>
      
      <div className="grades-chart-container">
        <ChartWrapper
          chartId="gradesChart"
          chartType="bar"
          data={chartData}
          options={chartOptions}
          ariaLabel="Student grades chart"
        />
      </div>
      
      <style jsx>{`
        .card {
          background-color: #fff;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          margin-bottom: 20px;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        h3 {
          margin: 0;
          padding: 16px 24px;
          font-size: 20px;
          font-weight: 600;
          color: #2c3e50;
          background-color: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }
        
        .grades-chart-container {
          height: 300px;
          padding: 20px;
          position: relative;
          flex: 1;
        }
      `}</style>
    </div>
  );
};

export default GradesCard;