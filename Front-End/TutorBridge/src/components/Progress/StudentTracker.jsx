import React, { useState, useEffect } from "react";
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const StudentTracker = ({ studentData }) => {
  // State for tracking the current date and week offset
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showTrackerDetails, setShowTrackerDetails] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Real login data from API
  const [loginData, setLoginData] = useState({});
  const [loginStats, setLoginStats] = useState(null);
  const [sessionData, setSessionData] = useState([]);

  // Update the current date every minute for real-time display
  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch real login data from the backend
  useEffect(() => {
    const fetchLoginData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Determine date range based on week offset
        const today = new Date();
        const startOfWeek = new Date(today);
        const dayOfWeek = startOfWeek.getDay() || 7; // 0 is Sunday, 7 for compatibility
        startOfWeek.setDate(
          startOfWeek.getDate() - dayOfWeek + 1 + currentWeekOffset * 7
        ); // Get Monday

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 6); // Get Sunday

        // Format dates for API
        const startDate = startOfWeek.toISOString().split("T")[0];
        const endDate = endOfWeek.toISOString().split("T")[0];

        const studentId = localStorage.getItem("selectedStudentId");

        console.log("studentId in StudentTracker.jsx", studentId);

        // Fetch login stats from the API
        const response = await fetch(
          `http://localhost:8080/api/sessions/student/${studentId}`
        );

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        const data = await response.json();
        console.log("data in StudentTracker.jsx", data);

        // Store session data
        setSessionData(Array.isArray(data) ? data : []);

        // Process mock login stats
        // Create simulated stats based on session data
        const mockStats = processSessionsIntoStats(
          Array.isArray(data) ? data : []
        );
        setLoginStats(mockStats);

        // Process the daily login data into our format
        const processedData = {};

        // Create login entries based on sessions
        if (Array.isArray(data) && data.length > 0) {
          data.forEach((session) => {
            if (session.sessionDate) {
              const sessionDate = new Date(session.sessionDate);
              const dateString = sessionDate.toISOString().split("T")[0];

              if (!processedData[dateString]) {
                processedData[dateString] = {
                  count: 1,
                  timestamps: [sessionDate.toLocaleTimeString()],
                };
              } else {
                processedData[dateString].count++;
                processedData[dateString].timestamps.push(
                  sessionDate.toLocaleTimeString()
                );
              }
            }
          });
        } else {
          // If no real data, use our existing dummy data method
          weekDates.forEach((date) => {
            const dayName = date.toLocaleDateString("en-US", {
              weekday: "long",
            });
            // Use a constant 1 to represent sessions on these days
            const count = mockStats.dailyLogins?.[dayName] || 0;

            if (count > 0) {
              const dateString = date.toISOString().split("T")[0];
              processedData[dateString] = {
                count: count,
                timestamps: ["12:30:00"], // Use a default time
              };
            }
          });
        }

        setLoginData(processedData);
      } catch (err) {
        console.error("Error fetching login data:", err);
        setError(err.message);

        // Fall back to using dummy data if the API fails
        const dummyData = generateDummyLoginData();
        setLoginData(dummyData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLoginData();
  }, [currentWeekOffset]);

  // Process session data into stats format
  const processSessionsIntoStats = (sessions) => {
    if (!sessions || sessions.length === 0) {
      return {
        weeklyLogins: 0,
        mostActiveDay: "None",
        mostActiveCount: 0,
        dailyLogins: {},
      };
    }

    // Count sessions by day of week
    const dailyCount = {
      Monday: 0,
      Tuesday: 0,
      Wednesday: 0,
      Thursday: 0,
      Friday: 0,
      Saturday: 0,
      Sunday: 0,
    };

    sessions.forEach((session) => {
      if (session.sessionDate) {
        const sessionDate = new Date(session.sessionDate);
        const dayName = sessionDate.toLocaleDateString("en-US", {
          weekday: "long",
        });
        dailyCount[dayName] = (dailyCount[dayName] || 0) + 1;
      }
    });

    // Find most active day
    let mostActiveDay = "None";
    let mostActiveCount = 0;
    Object.entries(dailyCount).forEach(([day, count]) => {
      if (count > mostActiveCount) {
        mostActiveDay = day;
        mostActiveCount = count;
      }
    });

    return {
      weeklyLogins: sessions.length,
      mostActiveDay,
      mostActiveCount,
      dailyLogins: dailyCount,
    };
  };

  // Keep the generateDummyLoginData function as a fallback
  const generateDummyLoginData = () => {
    // Use the engagement score to create a plausible login pattern
    const score = studentData.tracker
      ? studentData.tracker[studentData.tracker.length - 1]
      : 3;

    // Higher score = more logins
    const loginFrequency = Math.min(Math.max(Math.round(score), 1), 5);

    const dummyData = {};
    const today = new Date();

    // Generate login data for past 14 days with frequency based on engagement score
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split("T")[0];

      // Higher engagement score = higher chance of logging in on any given day
      const hasLogin = Math.random() < loginFrequency / 5;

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
            `${hour.toString().padStart(2, "0")}:${minute
              .toString()
              .padStart(2, "0")}:${second.toString().padStart(2, "0")}`
          );
        }

        // Sort timestamps chronologically
        timestamps.sort();

        dummyData[dateString] = {
          count: loginCount,
          timestamps: timestamps,
        };
      }
    }

    return dummyData;
  };

  // Function to get the dates for the current week view
  const getWeekDates = (weekOffset = 0) => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday, etc.
    const diff =
      today.getDate() -
      currentDay +
      (currentDay === 0 ? -6 : 1) +
      weekOffset * 7; // Adjust to get Monday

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
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  // Function to check if student logged in on a specific date
  const getLoginInfo = (date) => {
    const dateString = date.toISOString().split("T")[0];
    return loginData[dateString] || { count: 0, timestamps: [] };
  };

  // Function to navigate between weeks
  const changeWeek = (direction) => {
    setCurrentWeekOffset((prev) => prev + direction);
  };

  // Generate tracker data from sessions
  const generateTrackerData = () => {
    // If we have real session data, use it
    if (sessionData && sessionData.length > 0) {
      // Group sessions by week
      const now = new Date();
      const weeklyData = [0, 0, 0]; // Default 3 weeks of data

      sessionData.forEach((session) => {
        if (session.sessionDate) {
          const sessionDate = new Date(session.sessionDate);
          const weekDiff = Math.floor(
            (now - sessionDate) / (7 * 24 * 60 * 60 * 1000)
          );

          // Only count sessions from the last 3 weeks
          if (weekDiff >= 0 && weekDiff < 3) {
            // Calculate engagement score based on duration
            const durationScore = session.durationMinutes
              ? Math.min(session.durationMinutes / 30, 5)
              : 1;
            weeklyData[weekDiff] += durationScore;
          }
        }
      });

      // Normalize scores to be between 0-5
      return weeklyData.map((score) => Math.min(Math.max(score, 0), 5));
    }

    // Fallback to provided data if available
    return studentData.tracker || [0, 0, 0];
  };

  // Chart data for engagement tracking
  const trackerData = {
    labels: ["Week 1", "Week 2", "Week 3"],
    datasets: [
      {
        label: "Engagement Score",
        data: generateTrackerData(),
        borderColor: "#ff6384",
        backgroundColor: "rgba(255,99,132,0.2)",
        fill: true,
      },
    ],
  };

  // Get formatted date range for display
  const startDateFormatted = formatDate(weekDates[0]);
  const endDateFormatted = formatDate(weekDates[6]);

  // Calculate total logins for the current week view using API data if available
  const totalWeeklyLogins = loginStats
    ? loginStats.weeklyLogins
    : weekDates.reduce((total, date) => {
        const loginInfo = getLoginInfo(date);
        return total + loginInfo.count;
      }, 0);

  // Find the most active day of the week
  const findMostActiveDay = () => {
    // Use data from API if available
    if (loginStats && loginStats.mostActiveDay) {
      return `${loginStats.mostActiveDay} (${loginStats.mostActiveCount} logins)`;
    }

    // Otherwise calculate from current week data
    let maxLogins = 0;
    let mostActiveDay = "";

    weekDates.forEach((date) => {
      const loginInfo = getLoginInfo(date);
      if (loginInfo.count > maxLogins) {
        maxLogins = loginInfo.count;
        mostActiveDay = date.toLocaleDateString("en-US", { weekday: "long" });
      }
    });

    return maxLogins > 0
      ? `${mostActiveDay} (${maxLogins} logins)`
      : "No logins this week";
  };

  // Get the last login time
  const getLastLoginTime = () => {
    // Use real session data if available
    if (sessionData && sessionData.length > 0) {
      // Sort sessions by date (newest first)
      const sortedSessions = [...sessionData].sort(
        (a, b) => new Date(b.sessionDate) - new Date(a.sessionDate)
      );

      if (sortedSessions[0] && sortedSessions[0].sessionDate) {
        const lastSession = new Date(sortedSessions[0].sessionDate);
        return lastSession.toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      }
    }

    // Otherwise use login data
    let lastLogin = null;

    Object.entries(loginData).forEach(([dateStr, data]) => {
      if (data.timestamps && data.timestamps.length > 0) {
        const dateObj = new Date(
          `${dateStr}T${data.timestamps[data.timestamps.length - 1]}`
        );
        if (!lastLogin || dateObj > lastLogin) {
          lastLogin = dateObj;
        }
      }
    });

    if (lastLogin) {
      return lastLogin.toLocaleString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return "No recent logins";
  };

  // Toggle tracker details visibility
  const toggleTrackerDetails = () => {
    setShowTrackerDetails((prev) => !prev);
  };

  return (
    <div className="card">
      <div className="card-header" onClick={toggleTrackerDetails}>
        <h3>Student Tracker</h3>
        <button className="toggle-btn">{showTrackerDetails ? "▲" : "▼"}</button>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <p>Loading activity data...</p>
        </div>
      ) : error ? (
        <div className="error-container">
          <p>Error loading data: {error}</p>
          <p>Displaying estimated data instead.</p>
        </div>
      ) : !showTrackerDetails ? (
        <PlaceholderMessage
          icon="📊"
          title="Activity Tracker"
          messages={[
            "Student activity is currently collapsed.",
            "Click the header to expand and view activity patterns.",
          ]}
          className="tracker-placeholder"
        />
      ) : (
        <>
          <div className="tracker-content">
            <div className="login-tracker">
              <div className="login-tracker-header">
                <button onClick={() => changeWeek(-1)} className="week-nav-btn">
                  &lt; Previous
                </button>
                <h4>
                  Session Activity: {startDateFormatted} - {endDateFormatted}
                </h4>
                <button onClick={() => changeWeek(1)} className="week-nav-btn">
                  Next &gt;
                </button>
              </div>

              <div className="login-calendar">
                {weekDates.map((date, index) => {
                  const loginInfo = getLoginInfo(date);
                  const isToday =
                    date.toDateString() === new Date().toDateString();
                  const hasLogins = loginInfo.count > 0;

                  return (
                    <div
                      key={index}
                      className={`calendar-day ${isToday ? "today" : ""} ${
                        hasLogins ? "has-login" : "no-login"
                      }`}
                    >
                      <div className="day-header">
                        {date.toLocaleDateString("en-US", { weekday: "short" })}
                      </div>
                      <div className="day-date">{date.getDate()}</div>
                      <div className="login-indicator">
                        {hasLogins ? (
                          <div
                            className="login-count"
                            title={loginInfo.timestamps.join("\n")}
                          >
                            {loginInfo.count}{" "}
                            {loginInfo.count === 1 ? "session" : "sessions"}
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
              <span className="summary-label">Weekly Sessions:</span>
              <span className="summary-value">{totalWeeklyLogins}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Most Active Day:</span>
              <span className="summary-value">{findMostActiveDay()}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Last Session:</span>
              <span className="summary-value">{getLastLoginTime()}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Current Time:</span>
              <span className="summary-value">
                {currentDate.toLocaleTimeString()}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentTracker;