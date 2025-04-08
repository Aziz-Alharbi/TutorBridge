import React, { useState, useEffect } from 'react';
import './TutorDashboard.css';
import { parseISO, format, isAfter, isBefore } from 'date-fns';

// Utility function for consistent date formatting
const formatSessionDate = (dateString, fallbackDay = null) => {
  try {
    // First, try parsing the dateString
    if (dateString) {
      const parsedDate = parseISO(dateString);
      if (!isNaN(parsedDate.getTime())) {
        return format(parsedDate, 'yyyy-MM-dd');
      }
    }
    
    // If dateString fails, try fallback day
    if (fallbackDay) {
      try {
        const fallbackParsedDate = parseISO(fallbackDay);
        if (!isNaN(fallbackParsedDate.getTime())) {
          return format(fallbackParsedDate, 'yyyy-MM-dd');
        }
      } catch (dayParseError) {
        console.warn("Could not parse fallback day:", dayParseError);
      }
    }
    
    return "Unavailable Date";
  } catch (error) {
    console.error("Date formatting error:", error);
    return "Unavailable Date";
  }
};

// Utility function for determining session status
const determineSessionStatus = (session) => {
  const now = new Date();
  
  // If status is explicitly set, use that
  if (session.status?.toLowerCase() === 'completed') return 'Completed';
  if (session.status?.toLowerCase() === 'scheduled') return 'Upcoming';
  
  // Try to parse the session date
  let sessionDate;
  try {
    sessionDate = session.sessionDate 
      ? parseISO(session.sessionDate) 
      : (session.day ? parseISO(session.day) : null);
  } catch (error) {
    console.warn("Could not parse date:", error);
    return 'Unknown';
  }
  
  if (!sessionDate) return 'Unknown';
  
  // If the session date is in the past
  if (isBefore(sessionDate, now)) {
    return 'Completed';
  }
  
  // If the session date is in the future
  if (isAfter(sessionDate, now)) {
    return 'Upcoming';
  }
  
  return 'Completed';
};

const TutorDashboard = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedSession, setSelectedSession] = useState(null);

  const tutorId = localStorage.getItem("userId");

  // Fetch sessions on component mount
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        
        if (!tutorId) {
          console.log("No user ID found");
          setLoading(false);
          return;
        }

        let actualData = [];
        
        // Fetch bookings
        try {
          const bookingsResponse = await fetch(`http://localhost:8080/api/bookings/tutor/${tutorId}`);
          
          if (bookingsResponse.ok) {
            const bookingsData = await bookingsResponse.json();
            actualData = bookingsData.map(bookingData => {
              const booking = bookingData.booking || {};
              const student = bookingData.student || {};
              
              return {
                id: booking.id,
                isBooking: true,
                studentId: booking.studentId,
                studentName: student.name || student.email || 'Student',
                email: student.email || 'No email provided',
                subject: booking.subject || 'General Tutoring',
                sessionDate: booking.day,
                status: booking.status || 'scheduled',
                time: booking.time
              };
            });
          }
        } catch (bookingError) {
          console.error("Error fetching bookings:", bookingError);
        }
        
        // Fetch sessions
        try {
          const sessionsResponse = await fetch(`http://localhost:8080/api/sessions/tutor/${tutorId}`);
          
          if (sessionsResponse.ok) {
            const sessionsData = await sessionsResponse.json();
            const processedSessions = sessionsData.map(session => ({
              id: session.id,
              isBooking: false,
              studentId: session.studentId,
              studentName: session.studentName || 'Student',
              email: session.studentEmail || 'No email provided',
              subject: session.subject || 'General Tutoring',
              sessionDate: session.sessionDate,status: session.status || 'scheduled',
              time: session.time,
              rating: session.rating || 0
            }));
            
            actualData = [...actualData, ...processedSessions];
          }
        } catch (sessionError) {
          console.error("Error fetching sessions:", sessionError);
        }
        
        setSessions(actualData);
      } catch (err) {
        console.error("Error in data fetching:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [tutorId]);

  // Filter sessions based on the active tab
  const filteredSessions = sessions.filter(session => {
    const status = determineSessionStatus(session);
    
    if (activeTab === "all") return true;
    if (activeTab === "rated") return session.rating > 0;
    if (activeTab === "upcoming") return status === "Upcoming";
    
    return true;
  });

  if (loading) {
    return <div className="loading-indicator">Loading session history...</div>;
  }

  return (
    <div className="dashboard-container">
      {selectedSession ? (
        <>
          <div className="back-button" onClick={() => setSelectedSession(null)}>
            ← Back
          </div>
          <SessionDetailView
            session={selectedSession}
          />
        </>
      ) : (
        <>
          <h2 className="dashboard-title">Tutor Dashboard</h2>
          
          <div className="tabs-container">
            <div className="tabs-list">
              {["all", "rated", "upcoming"].map(tab => (
                <button 
                  key={tab}
                  className={`tabs-trigger ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "all" ? "All Sessions" : 
                   tab === "rated" ? "Rated Sessions" : 
                   "Upcoming"}
                </button>
              ))}
            </div>
          </div>
          
          {filteredSessions.length > 0 ? (
            <div className="session-cards">
              {filteredSessions.map(session => (
                <SessionCard 
                  key={session.id} 
                  session={session} 
                  onSelectSession={() => setSelectedSession(session)}
                />
              ))}
            </div>
          ) : (
            <div className="no-sessions-message">No sessions found.</div>
          )}
        </>
      )}
    </div>
  );
};

// Session Card Component
const SessionCard = ({ session, onSelectSession }) => {
  const status = determineSessionStatus(session);
  
  const getSubjectIcon = (subject) => {
    const iconMap = {
      'computer science': '💻',
      'mathematics': '📊',
      'physics': '⚛️',
      'biology': '🧬',
      'chemistry': '🧪',
      'english': '📝',
      'history': '📜',
      'economics': '📈'
    };
    return iconMap[subject?.toLowerCase()] || '📚';
  };

  return (
    <div className="session-card" onClick={onSelectSession}>
      <div className="session-header">
        <div className="session-subject">{session.subject}</div>
        <div className="session-status">{status}</div>
      </div>
      <div className="session-body">
        <div className="session-icon">
          {getSubjectIcon(session.subject)}
        </div>
        <div className="session-info">
          <h3>{session.studentName}</h3>
          <p>
            {formatSessionDate(session.sessionDate)} 
            <span className="view-details">view details</span>
          </p>
        </div>
      </div>
      <button className="session-action-button">
        View Details
      </button>
    </div>
  );
};

// Session Detail View Component
const SessionDetailView = ({ session }) => {
  const status = determineSessionStatus(session);

  return (
    <div className="session-detail-container">
      <div className="session-detail-header">
        <div className="session-detail-subject">{session.subject}</div>
        <div className="session-detail-rating">{status}</div>
      </div>
      
      <div className="session-detail-content">
        <div className="session-detail-icon">👤</div>
        <div className="session-detail-info">
          <h3>{session.studentName}</h3>
          <p>{session.email}</p>
        </div>
      </div>
      
      <div className="session-details-section">
        <div className="detail-item">
          <strong>Date:</strong> {formatSessionDate(session.sessionDate)}
        </div>
        <div className="detail-item">
          <strong>Time:</strong> {session.time || 'N/A'}
        </div>
        <div className="detail-item">
          <strong>Status:</strong> {status}
        </div>
        
        {session.rating > 0 && (
          <div className="rating-section">
            <h3>Student Rating</h3>
            <div className="detail-item">
              <strong>Rating:</strong> {session.rating}/5
            </div>
            <div className="stars-display">
              {[1, 2, 3, 4, 5].map(star => (
                <span 
                  key={star} 
                  className={star <= session.rating ? 'star-filled' : 'star-empty'}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TutorDashboard;