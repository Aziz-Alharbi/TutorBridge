import React, { useState, useEffect } from 'react';
import './StudentDashboard.css';
import { parseISO, format, isAfter, isBefore, isEqual } from 'date-fns';

// Utility function for consistent date formatting
const formatSessionDate = (dateString, fallbackDay = null, fallbackTime = null) => {
  try {
    // First, try parsing the dateString
    if (dateString) {
      const parsedDate = parseISO(dateString);
      if (!isNaN(parsedDate.getTime())) {
        return format(parsedDate, 'MM/dd/yyyy');
      }
    }
    
    // If dateString fails, try fallback day
    if (fallbackDay) {
      try {
        const fallbackParsedDate = parseISO(fallbackDay);
        if (!isNaN(fallbackParsedDate.getTime())) {
          return format(fallbackParsedDate, 'MM/dd/yyyy');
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
  
  // If status is explicitly 'completed', always return 'Completed'
  if (session.status?.toLowerCase() === 'completed') return 'Completed';
  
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
  
  // If the session date is in the past and not marked as completed
  if (isBefore(sessionDate, now)) {
    return 'Completed'; // This will allow rating for past sessions
  }
  
  // If the session date is in the future
  if (isAfter(sessionDate, now)) {
    return 'Upcoming';
  }
  
  return 'Completed';
};

const StudentDashboard = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedSession, setSelectedSession] = useState(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const studentId = localStorage.getItem("userId");

  // Standardize session/booking data
  const normalizeSessionData = (item) => {
    const booking = item.booking || item;
    const tutor = item.tutor || {};
    
    return {
      id: booking.id || item.id,
      tutorId: booking.tutorId || item.tutorId,
      tutorName: tutor.firstName && tutor.lastName 
        ? `${tutor.firstName} ${tutor.lastName}` 
        : tutor.email || booking.tutorName || `Tutor ${booking.tutorId}`,
      subject: booking.subject || item.subject || "General Tutoring",
      sessionDate: item.sessionDate || booking.day,
      day: booking.day,
      time: booking.time,
      status: booking.status || item.status || 'scheduled',
      durationMinutes: item.durationMinutes || booking.durationMinutes || 60,
      notes: booking.notes || item.notes || "Scheduled session",
      isRated: item.isRated || false,
      rating: item.rating || 0,
      feedback: item.feedback || "",
      topics: item.topics || ["Scheduled tutorial"]
    };
  };

  // Fetch sessions on component mount
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        
        if (!studentId) {
          console.log("No user ID found");
          setLoading(false);
          return;
        }

        let actualData = [];
        
        // Fetch bookings
        try {
          const bookingsResponse = await fetch(`http://localhost:8080/api/bookings/student/${studentId}`);
          
          if (bookingsResponse.ok) {
            const bookingsData = await bookingsResponse.json();
            actualData = bookingsData.map(normalizeSessionData);
          }
        } catch (bookingError) {
          console.error("Error fetching bookings:", bookingError);
        }
        
        // Fetch sessions
        try {
          const sessionsResponse = await fetch(`http://localhost:8080/api/sessions/student/${studentId}`);
          
          if (sessionsResponse.ok) {
            const sessionsData = await sessionsResponse.json();
            const processedSessions = sessionsData.map(normalizeSessionData);
            
            // Merge sessions with bookings, prioritizing session data
            actualData = [
              ...actualData,
              ...processedSessions.filter(session => 
                !actualData.some(existingSession => existingSession.id === session.id)
              )
            ];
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
  }, [studentId]);

  // Handle rating submission
  const handleSubmitRating = async () => {
    // Validate feedback for low ratings
    if (rating <= 2 && (!feedback || feedback.length < 10)) {
      setFeedbackError('Please provide detailed feedback for ratings of 2 stars or below.');
      return;
    }

    setSubmitting(true);
    setFeedbackError('');

    try {
      const ratingData = {
        sessionId: selectedSession.id,
        rating: rating,
        feedback: feedback
      };

      const response = await fetch('http://localhost:8080/api/ratings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(ratingData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit rating');
      }

      // Update the session in the state to reflect it's now rated
      const updatedSessions = sessions.map(session => 
        session.id === selectedSession.id 
          ? { ...session, isRated: true, rating: rating, feedback: feedback }
          : session
      );
      
      setSessions(updatedSessions);
      setSelectedSession({ ...selectedSession, isRated: true, rating: rating, feedback: feedback });
      setShowRatingModal(false);
      setRating(0);
      setFeedback('');
      alert('Rating submitted successfully!');
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Failed to submit rating. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter sessions based on the active tab
  const filteredSessions = sessions.filter(session => {
    const status = determineSessionStatus(session);
    
    if (activeTab === "all") return true;
    if (activeTab === "rated") return session.isRated;
    if (activeTab === "needRating") {
      return status === "Completed" && !session.isRated;
    }
    if (activeTab === "upcoming") {
      return status === "Upcoming";
    }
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
            onRate={() => {
              const status = determineSessionStatus(selectedSession);
              if (status === "Completed" && !selectedSession.isRated) {
                setShowRatingModal(true);
              } else if (selectedSession.isRated) {
                alert("You have already rated this session.");
              } else {
                alert("You can only rate completed sessions.");
              }
            }}
          />
        </>
      ) : (
        <>
          <h2 className="dashboard-title">Student Dashboard</h2>
          
          <div className="tabs-container">
            <div className="tabs-list">
              {["all", "rated", "needRating", "upcoming"].map(tab => (
                <button 
                  key={tab}
                  className={`tabs-trigger ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "all" ? "All Sessions" : 
                   tab === "rated" ? "Rated" : 
                   tab === "needRating" ? "Need Rating" : 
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
      
      {showRatingModal && (
        <RatingModal
          onClose={() => {
            setShowRatingModal(false);
            setRating(0);
            setFeedback('');
            setFeedbackError('');
          }}
          rating={rating}
          setRating={setRating}
          feedback={feedback}
          setFeedback={setFeedback}
          feedbackError={feedbackError}
          onSubmit={handleSubmitRating}
          submitting={submitting}
        />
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
        <div className="session-title">{session.subject}</div>
        <div className="session-status">
          {session.isRated ? `★ ${session.rating}` : status}
        </div>
      </div>
      <div className="session-body">
        <div className="session-icon">
          {getSubjectIcon(session.subject)}
        </div>
        <div className="session-info">
          <h3>{session.tutorName}</h3>
          <p>
            {formatSessionDate(session.sessionDate, session.day)} 
            <span className="view-details">view details</span>
          </p>
        </div>
      </div>
      <button className="session-action-button">
        {status === "Completed" && !session.isRated 
          ? 'Rate Session' 
          : 'View Details'}
      </button>
    </div>
  );
};

// Session Detail View Component
const SessionDetailView = ({ session, onRate }) => {
  const status = determineSessionStatus(session);

  return (
    <div className="session-detail-container">
      <div className="session-detail-header">
        <div className="session-subject">{session.subject}</div>
        <div className="session-status">
          {session.isRated ? `★ ${session.rating}` : status}
        </div>
      </div>
      
      <div className="session-detail-content">
        <div className="tutor-info">
          <h3>{session.tutorName}</h3>
          <p>{formatSessionDate(session.sessionDate, session.day)}</p>
        </div>
        
        <div className="session-details-section">
          <div className="detail-item">
            <strong>Date:</strong> {formatSessionDate(session.sessionDate, session.day)}
          </div>
          <div className="detail-item">
            <strong>Time:</strong> {session.time || 'N/A'}
          </div>
          <div className="detail-item">
            <strong>Duration:</strong> {session.durationMinutes} minutes
          </div>
          <div className="detail-item">
            <strong>Status:</strong> {status}
          </div>
          <div className="detail-item">
            <strong>Notes:</strong> {session.notes}
          </div>
        </div>
        
        {status === "Completed" && !session.isRated && (
          <button 
            onClick={onRate} 
            className="rate-session-button"
          >
            Rate Session
          </button>
        )}
      </div>
    </div>
  );
};

// Rating Modal Component
const RatingModal = ({ 
  onClose, 
  rating, 
  setRating, 
  feedback, 
  setFeedback, 
  feedbackError,
  onSubmit, 
  submitting 
}) => {
  return (
    <div className="rating-modal-overlay" onClick={onClose}>
      <div className="rating-modal" onClick={e => e.stopPropagation()}>
        <h2>Rate Your Session</h2>
        <div className="star-rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <span 
              key={star}
              className={star <= rating ? 'active' : ''}
              onClick={() => setRating(star)}
            >
              ★
            </span>
          ))}
        </div>
        
        {rating <= 2 && (
          <div className="low-rating-warning">
            For ratings of 2 stars or lower, please provide detailed feedback.
          </div>
        )}
        
        <textarea
          placeholder="Share your experience with this tutor..."
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />
        
        {feedbackError && (
          <div className="feedback-error">{feedbackError}</div>
        )}
        
        <div className="rating-modal-actions">
          <button onClick={onClose} disabled={submitting}>Cancel</button>
          <button 
            onClick={onSubmit} 
            disabled={rating === 0 || submitting || (rating <= 2 && (!feedback ||   feedback.length < 10))}
            >
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  export default StudentDashboard;