import React, { useState, useEffect } from 'react';
import './TutorDashboard.css';
import apiService from '../../Services/apiService';
import { Tabs, TabsList, TabsTrigger } from "./tabs";

const TutorDashboard = () => {
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  // Helper function to format session time
  const formatSessionTime = (dateString, durationMinutes) => {
    const date = new Date(dateString);
    const startTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const endDate = new Date(date.getTime() + durationMinutes * 60000);
    const endTime = endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `${startTime} - ${endTime}`;
  };

  // Mock data for fallback
  const mockSessions = [
    {
      id: 1,
      studentId: 201,
      studentName: 'Alex Johnson',
      email: 'demo@example.invalid',
      subject: 'Computer Science',
      rating: 4,
      description: 'Session on algorithms and data structures',
      sessionDate: '2025-02-15',
      sessionTime: '14:00 - 15:30',
      duration: '1.5 hours',
      topics: ['Algorithms', 'Data Structures'],
      status: 'COMPLETED',
      hasRating: true,
      feedback: 'Very helpful session. The explanations were clear and I understood everything well.'
    },
    {
      id: 2,
      studentId: 202,
      studentName: 'Sarah Williams',
      email: 'demo@example.invalid',
      subject: 'Mathematics',
      rating: 5,
      description: 'Calculus and linear algebra session',
      sessionDate: '2025-02-18',
      sessionTime: '10:00 - 11:30',
      duration: '1.5 hours',
      topics: ['Calculus', 'Linear Algebra'],
      status: 'COMPLETED',
      hasRating: true,
      feedback: 'Excellent session! I feel much more confident about the upcoming exam now.'
    },
    {
      id: 3,
      studentId: 203,
      studentName: 'Michael Brown',
      email: 'demo@example.invalid',
      subject: 'Chemistry',
      rating: 0,
      description: 'Organic chemistry review',
      sessionDate: '2025-03-05',
      sessionTime: '16:00 - 17:30',
      duration: '1.5 hours',
      topics: ['Organic Chemistry'],
      status: 'COMPLETED',
      hasRating: false,
      feedback: ''
    },
    {
      id: 4,
      studentId: 204,
      studentName: 'Emily Chen',
      email: 'demo@example.invalid',
      subject: 'Physics',
      rating: 0,
      description: 'Mechanics and thermodynamics review',
      sessionDate: '2025-03-10',
      sessionTime: '13:00 - 14:30',
      duration: '1.5 hours',
      topics: ['Mechanics', 'Thermodynamics'],
      status: 'SCHEDULED',
      hasRating: false,
      feedback: ''
    }
  ];

  // Fetch sessions on component mount
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        
        try {
          // We would need a different endpoint for tutor sessions
          // For now, using mock data
          // In a real implementation, you would call something like:
          // const data = await apiService.getTutorSessionHistory();
          
          setSessions(mockSessions);
        } catch (apiError) {
          console.error("API call failed, using mock data", apiError);
          setSessions(mockSessions);
        }
        
      } catch (err) {
        setError('Failed to load session history. Please try again later.');
        console.error(err);
        setSessions(mockSessions); // Fallback to mock data even if there's an error
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  // Function to get subject-specific icon
  const getSubjectIcon = (subject) => {
    switch(subject.toLowerCase()) {
      case 'computer science':
        return '💻';
      case 'mathematics':
        return '📊';
      case 'chemistry':
        return '🧪';
      case 'physics':
        return '⚛️';
      case 'biology':
        return '🧬';
      case 'english':
        return '📝';
      case 'history':
        return '📜';
      case 'economics':
        return '📈';
      default:
        return '📚';
    }
  };

  const handleSelectSession = (session) => {
    setSelectedSession(session);
  };

  const handleBackToList = () => {
    setSelectedSession(null);
  };

  // Filter sessions based on the active tab
  const filteredSessions = sessions.filter(session => {
    if (activeTab === "all") return true;
    if (activeTab === "rated") return session.hasRating;
    if (activeTab === "upcoming") return session.status === "SCHEDULED";
    return true;
  });

  if (loading) {
    return <div className="loading-indicator">Loading session history...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="dashboard-container">
      {selectedSession ? (
        <>
          <div className="back-button" onClick={handleBackToList}>
            ← Back
          </div>
          <div className="dashboard-header">Session Details</div>
          <SessionDetailView
            session={selectedSession}
          />
        </>
      ) : (
        <>
          <h2 className="dashboard-title">Tutor Dashboard</h2>
          
          <Tabs className="dashboard-tabs">
            <TabsList className="dashboard-tabs-list">
              <TabsTrigger 
                value="all" 
                active={activeTab === "all"} 
                onClick={setActiveTab}
              >
                All Sessions
              </TabsTrigger>
              <TabsTrigger 
                value="rated" 
                active={activeTab === "rated"} 
                onClick={setActiveTab}
              >
                Rated Sessions
              </TabsTrigger>
              <TabsTrigger 
                value="upcoming" 
                active={activeTab === "upcoming"} 
                onClick={setActiveTab}
              >
                Upcoming
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <SessionListView
            sessions={filteredSessions}
            onSelectSession={handleSelectSession}
            getSubjectIcon={getSubjectIcon}
          />
        </>
      )}
    </div>
  );
};

const SessionListView = ({ sessions, onSelectSession, getSubjectIcon }) => (
  <div className="session-list-container">
    {sessions.length === 0 ? (
      <div className="no-sessions-message">No sessions found.</div>
    ) : (
      sessions.map(session => (
        <div
          key={session.id}
          className="session-card"
          onClick={() => onSelectSession(session)}
        >
          <div className="session-header">
            <div className="session-subject">Session: {session.subject}</div>
            <div className="session-rating">
              {session.hasRating ? `★ ${session.rating}` : 'Not rated'}
            </div>
          </div>
          <div className="session-content">
            <div className="session-icon subject-icon">
              {getSubjectIcon(session.subject)}
            </div>
            <div className="session-details">
              <h3>{session.studentName}</h3>
              <p>{session.sessionDate} <span className="view-more">view details</span></p>
            </div>
          </div>
          <button className="action-button">
            View Details
          </button>
        </div>
      ))
    )}
  </div>
);

const SessionDetailView = ({ session }) => {
  return (
    <div className="session-detail-container">
      <div className="session-detail-header">
        <div className="session-detail-subject">Subject: {session.subject}</div>
        <div className="session-detail-rating">
          {session.hasRating ? `★ ${session.rating}` : 'Not rated'}
        </div>
      </div>
      <div className="session-detail-content">
        <div className="session-detail-icon">👤</div>
        <div className="session-detail-info">
          <h3>{session.studentName}</h3>
          <p>{session.email}</p>
        </div>
        <div className="session-detail-actions">
          <button className="contact-button">Contact Student</button>
        </div>
      </div>
      
      <div className="session-items">
        <div className="session-item session-details-item">
          <h3 className="session-details-title">Session Details</h3>
          <div className="session-details-content">
            <p><strong>Date:</strong> {session.sessionDate}</p>
            <p><strong>Time:</strong> {session.sessionTime}</p>
            <p><strong>Duration:</strong> {session.duration}</p>
            <p><strong>Status:</strong> {session.status}</p>
            <p><strong>Topics Covered:</strong></p>
            <div className="topics-list">
              {session.topics.map((topic, index) => (
                <span key={index} className="topic-tag">{topic}</span>
              ))}
            </div>
            {session.hasRating && (
              <div className="rating-feedback-section">
                <div className="rating-display">
                  <p><strong>Student Rating:</strong> {session.rating}/5</p>
                  <div className="stars-display">
                    {[1, 2, 3, 4, 5].map(star => (
                      <span key={star} className={star <= session.rating ? 'star-filled' : 'star-empty'}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                {session.feedback && (
                  <div className="feedback-section">
                    <p><strong>Student Feedback:</strong></p>
                    <p className="feedback-text">{session.feedback}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorDashboard;