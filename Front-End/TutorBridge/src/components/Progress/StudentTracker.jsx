import React, { useState, useEffect } from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const StudentTracker = ({ studentData }) => {
  // State for tracking the current date and week offset
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showTrackerDetails, setShowTrackerDetails] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  // Dummy data - will be replaced with database fetch
  const [loginData, setLoginData] = useState({});
  
  // Update the current date every minute for real-time display
  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  
  // Generate dummy login data based on student engagement score
  useEffect(() => {
    // Simulate loading from database
    setIsLoading(true);
    
    // Create timeout to simulate fetch from backend
    const timeout = setTimeout(() => {
      if (studentData) {
        const dummyData = generateDummyLoginData();
        setLoginData(dummyData);
      }
      setIsLoading(false);
    }, 800);
    
    return () => clearTimeout(timeout);
  }, [studentData]);
  
  // Function to generate dummy login data
  const generateDummyLoginData = () => {
    // Use the engagement score to create a plausible login pattern
    const score = studentData.tracker ? studentData.tracker[studentData.tracker.length - 1] : 3;
    
    // Higher score = more logins
    const loginFrequency = Math.min(Math.max(Math.round(score), 1), 5);
    
    const dummyData = {};
    const today = new Date();
    
    // Generate login data for past 14 days with frequency based on engagement score
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      // Higher engagement score = higher chance of logging in on any given day
      const hasLogin = Math.random() < (loginFrequency / 5);
      
      if (hasLogin) {
        // Number of logins per day also correlates with engagement
        const loginCount = Math.floor(Math.random() * loginFrequency) + 1;
        const timestamps = [];
        
        for (let j = 0; j < loginCount; j++) {
          // Generate random hour between 8am and 10pm
          const hour = Math.floor(Math.random() * 14) + 8;
          const minute = Math.floor(Math.random() * 60);
          const second = Math.floor(Math.random() * 60);
          timestamps.push(
            `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`
          );
        }
        
        // Sort timestamps chronologically
        timestamps.sort();
        
        dummyData[dateString] = { 
          count: loginCount, 
          timestamps: timestamps 
        };
      }
    }
    
    return dummyData;
  };
  
  // Function to get the dates for the current week view
  const getWeekDates = (weekOffset = 0) => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday, etc.
    const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1) + (weekOffset * 7); // Adjust to get Monday
    
    const monday = new Date(today.setDate(diff));
    const weekDates = [];
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      weekDates.push(day);
    }
    
    return weekDates;
  };
  
  // Get current week dates
  const weekDates = getWeekDates(currentWeekOffset);
  
  // Function to format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };
  
  // Function to check if student logged in on a specific date
  const getLoginInfo = (date) => {
    const dateString = date.toISOString().split('T')[0];
    return loginData[dateString] || { count: 0, timestamps: [] };
  };
  
  // Function to navigate between weeks
  const changeWeek = (direction) => {
    setCurrentWeekOffset(prev => prev + direction);
  };
  
  // Chart data for engagement tracking
  const trackerData = {
    labels: ['Week 1', 'Week 2', 'Week 3'],
    datasets: [{
      label: 'Engagement Score',
      data: studentData.tracker || [0, 0, 0],
      borderColor: '#ff6384',
      backgroundColor: 'rgba(255,99,132,0.2)',
      fill: true
    }]
  };
  
  // Get formatted date range for display
  const startDateFormatted = formatDate(weekDates[0]);
  const endDateFormatted = formatDate(weekDates[6]);

  // Calculate total logins for the current week view
  const totalWeeklyLogins = weekDates.reduce((total, date) => {
    const loginInfo = getLoginInfo(date);
    return total + loginInfo.count;
  }, 0);
  
  // Find the most active day of the week
  const findMostActiveDay = () => {
    let maxLogins = 0;
    let mostActiveDay = "";
    
    weekDates.forEach(date => {
      const loginInfo = getLoginInfo(date);
      if (loginInfo.count > maxLogins) {
        maxLogins = loginInfo.count;
        mostActiveDay = date.toLocaleDateString('en-US', { weekday: 'long' });
      }
    });
    
    return maxLogins > 0 ? `${mostActiveDay} (${maxLogins} logins)` : "No logins this week";
  };
  
  // Toggle tracker details visibility
  const toggleTrackerDetails = () => {
    setShowTrackerDetails(prev => !prev);
  };
  
  return (
    <div className="card">
      <div className="card-header" onClick={toggleTrackerDetails}>
        <h3>Student Tracker</h3>
        <button className="toggle-btn">
          {showTrackerDetails ? "▲" : "▼"}
        </button>
      </div>
      
      {isLoading ? (
        <div className="loading-container">
          <p>Loading login activity data...</p>
        </div>
      ) : !showTrackerDetails ? (
        <PlaceholderMessage
          icon="📊"
          title="Login Activity Tracker"
          messages={[
            "Student login activity is currently collapsed.",
            "Click the header to expand and view login patterns."
          ]}
          className="tracker-placeholder"
        />
      ) : (
        <>
          <div className="tracker-content">
            <div className="login-tracker">
              <div className="login-tracker-header">
                <button onClick={() => changeWeek(-1)} className="week-nav-btn">&lt; Previous</button>
                <h4>Login Activity: {startDateFormatted} - {endDateFormatted}</h4>
                <button onClick={() => changeWeek(1)} className="week-nav-btn">Next &gt;</button>
              </div>
              
              <div className="login-calendar">
                {weekDates.map((date, index) => {
                  const loginInfo = getLoginInfo(date);
                  const isToday = date.toDateString() === new Date().toDateString();
                  const hasLogins = loginInfo.count > 0;
                  
                  return (
                    <div 
                      key={index} 
                      className={`calendar-day ${isToday ? 'today' : ''} ${hasLogins ? 'has-login' : 'no-login'}`}
                    >
                      <div className="day-header">
                        {date.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div className="day-date">
                        {date.getDate()}
                      </div>
                      <div className="login-indicator">
                        {hasLogins ? (
                          <div className="login-count" title={loginInfo.timestamps.join('\n')}>
                            {loginInfo.count} {loginInfo.count === 1 ? 'login' : 'logins'}
                          </div>
                        ) : (
                          <div className="no-login-indicator">–</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="engagement-chart">
              <ChartWrapper
                chartId="trackerChart"
                chartType="line"
                data={trackerData}
                ariaLabel="Student tracker chart"
              />
            </div>
          </div>
          
          <div className="tracker-summary">
            <div className="summary-item">
              <span className="summary-label">Weekly Logins:</span>
              <span className="summary-value">{totalWeeklyLogins}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Most Active Day:</span>
              <span className="summary-value">{findMostActiveDay()}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Current Time:</span>
              <span className="summary-value">{currentDate.toLocaleTimeString()}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentTracker;