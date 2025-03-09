import React, { useState, useEffect } from 'react';
import './TutorRating.css';

// Simple Tabs Implementation
const Tabs = ({ children, value, onValueChange, className = '' }) => {
  return <div className={`tabs-container ${className}`}>{children}</div>;
};

const TabsList = ({ children, className = '' }) => {
  return <div className={`tabs-list ${className}`}>{children}</div>;
};

const TabsTrigger = ({ children, value, className = '', onClick }) => {
  return (
    <button className={`tabs-trigger ${className}`} onClick={() => onClick(value)}>
      {children}
    </button>
  );
};

const StudentProfile = () => {
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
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
      tutorId: 101,
      tutorName: 'Roger Marcus',
      email: 'demo@example.invalid',
      subject: 'Computer Science',
      rating: 4,
      description: 'Session on algorithms and data structures',
      sessionDate: '2025-02-15',
      sessionTime: '14:00 - 15:30',
      duration: '1.5 hours',
      topics: ['Algorithms', 'Data Structures'],
      status: 'COMPLETED',
      hasRating: true
    },
    {
      id: 2,
      tutorId: 102,
      tutorName: 'Hamza Yunus',
      email: 'demo@example.invalid',
      subject: 'Mathematics',
      rating: 5,
      description: 'Calculus and linear algebra session',
      sessionDate: '2025-02-18',
      sessionTime: '10:00 - 11:30',
      duration: '1.5 hours',
      topics: ['Calculus', 'Linear Algebra'],
      status: 'COMPLETED',
      hasRating: true
    },
    {
      id: 3,
      tutorId: 103,
      tutorName: 'Emma Thompson',
      email: 'demo@example.invalid',
      subject: 'Chemistry',
      rating: 0,
      description: 'Organic chemistry review',
      sessionDate: '2025-03-05',
      sessionTime: '16:00 - 17:30',
      duration: '1.5 hours',
      topics: ['Organic Chemistry'],
      status: 'COMPLETED',
      hasRating: false
    }
  ];

  // Fetch sessions on component mount
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        
        // Use mock data since API is not connected yet
        setTimeout(() => {
          setSessions(mockSessions);
          setLoading(false);
        }, 1000); // Simulate loading delay
        
        // When your API is ready, uncomment this code:
        /*
        try {
          const apiService = await import('../../services/apiService').then(module => module.default);
          const data = await apiService.getSessionHistory();
          
          // Transform the API data to match our component structure
          const formattedSessions = data.map(session => ({
            id: session.sessionId,
            tutorId: session.tutorId,
            tutorName: session.tutorName,
            email: `${session.tutorName.toLowerCase().replace(' ', '')}@tutorbridge.ac.uk`,
            subject: session.topic || 'General Session',
            rating: session.rating || 0,
            description: 'Session with ' + session.tutorName,
            sessionDate: new Date(session.sessionDate).toISOString().split('T')[0],
            sessionTime: formatSessionTime(session.sessionDate, session.durationMinutes),
            duration: `${session.durationMinutes / 60} hours`,
            topics: session.topic ? [session.topic] : ['General Topics'],
            status: session.status,
            hasRating: session.hasRating
          }));
          
          setSessions(formattedSessions);
        } catch (apiError) {
          console.error("API call failed, using mock data", apiError);
          setSessions(mockSessions);
        }
        */
        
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

  const handleSelectProfile = (profile) => {
    setSelectedProfile(profile);
  };

  const handleBackToList = () => {
    setSelectedProfile(null);
  };

  const handleOpenRatingModal = () => {
    setIsRatingModalOpen(true);
  };

  const handleCloseRatingModal = () => {
    setIsRatingModalOpen(false);
  };

  const handleRating = async (sessionId, rating, feedback) => {
    try {
      // For now, just update the state locally since API isn't connected
      setSessions(prevSessions =>
        prevSessions.map(session =>
          session.id === sessionId
            ? { ...session, rating, feedback, hasRating: true }
            : session
        )
      );
      
      // When API is ready, uncomment this:
      /*
      const apiService = await import('../../services/apiService').then(module => module.default);
      const response = await apiService.submitRating(sessionId, rating, feedback);
      
      if (response.success) {
        setSessions(prevSessions =>
          prevSessions.map(session =>
            session.id === sessionId
              ? { ...session, rating, feedback, hasRating: true }
              : session
          )
        );
      } else {
        alert(`Rating submission failed: ${response.message}`);
        return;
      }
      */
      
      handleCloseRatingModal();
      handleBackToList();
    } catch (err) {
      alert('An error occurred while submitting your rating. Please try again.');
      console.error(err);
    }
  };

  // Filter sessions based on the active tab
  const filteredSessions = sessions.filter(session => {
    if (activeTab === "all") return true;
    if (activeTab === "rated") return session.hasRating;
    if (activeTab === "unrated") return !session.hasRating && session.status === "COMPLETED";
    return true;
  });

  if (loading) {
    return <div className="loading-indicator">Loading session history...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="student-profile-container">
      {selectedProfile ? (
        <>
          <div className="back-button" onClick={handleBackToList}>
            ← Back
          </div>
          <div className="history-header">History</div>
          <ProfileDetailView
            profile={selectedProfile}
            onOpenRating={handleOpenRatingModal}
            hasRating={selectedProfile.hasRating}
          />
        </>
      ) : (
        <>
          <h2 className="tutor-profiles-title">Session History</h2>
          
          <Tabs
            defaultValue="all"
            value={activeTab}
            onValueChange={setActiveTab}
            className="history-tabs"
          >
            <TabsList className="history-tabs-list">
              <TabsTrigger value="all" onClick={setActiveTab}>All Sessions</TabsTrigger>
              <TabsTrigger value="rated" onClick={setActiveTab}>Rated</TabsTrigger>
              <TabsTrigger value="unrated" onClick={setActiveTab}>Need Rating</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <SessionListView
            sessions={filteredSessions}
            onSelectProfile={handleSelectProfile}
            getSubjectIcon={getSubjectIcon}
          />
        </>
      )}
      {isRatingModalOpen && (
        <RatingModal
          profile={selectedProfile}
          onClose={handleCloseRatingModal}
          onRate={(rating, feedback) => handleRating(selectedProfile.id, rating, feedback)}
        />
      )}
    </div>
  );
};

const SessionListView = ({ sessions, onSelectProfile, getSubjectIcon }) => (
  <div className="profile-list-container">
    {sessions.length === 0 ? (
      <div className="no-sessions-message">No sessions found.</div>
    ) : (
      sessions.map(session => (
        <div
          key={session.id}
          className="profile-card"
          onClick={() => onSelectProfile(session)}
        >
          <div className="profile-header">
            <div className="profile-year">Session: {session.subject}</div>
            <div className="profile-rating">
              {session.hasRating ? `★ ${session.rating}` : 'Not rated'}
            </div>
          </div>
          <div className="profile-content">
            <div className="profile-icon subject-icon">
              {getSubjectIcon(session.subject)}
            </div>
            <div className="profile-details">
              <h3>{session.tutorName}</h3>
              <p>{session.sessionDate} <span className="view-more">view details</span></p>
            </div>
          </div>
          <button className="contact-button">
            {session.hasRating ? 'View Details' : 'Rate Session'}
          </button>
        </div>
      ))
    )}
  </div>
);

const ProfileDetailView = ({ profile, onOpenRating, hasRating }) => {
  return (
    <div className="profile-detail-container">
      <div className="profile-detail-header">
        <div className="profile-detail-year">Subject: {profile.subject}</div>
        <div className="profile-detail-rating">
          {profile.hasRating ? `★ ${profile.rating}` : 'Not rated'}
        </div>
      </div>
      <div className="profile-detail-content">
        <div className="profile-detail-icon">👤</div>
        <div className="profile-detail-info">
          <h3>{profile.tutorName}</h3>
          <p>{profile.email}</p>
        </div>
        <div className="profile-detail-actions">
          {!hasRating && profile.status === "COMPLETED" && (
            <button className="rate-button" onClick={onOpenRating}>Rate</button>
          )}
          <button className="contact-button">Contact</button>
        </div>
      </div>
      
      <div className="history-items">
        <div className="history-item session-details-item">
          <h3 className="session-details-title">Session Details</h3>
          <div className="session-details-content">
            <p><strong>Date:</strong> {profile.sessionDate}</p>
            <p><strong>Time:</strong> {profile.sessionTime}</p>
            <p><strong>Duration:</strong> {profile.duration}</p>
            <p><strong>Status:</strong> {profile.status}</p>
            <p><strong>Topics Covered:</strong></p>
            <div className="topics-list">
              {profile.topics.map((topic, index) => (
                <span key={index} className="topic-tag">{topic}</span>
              ))}
            </div>
            {profile.hasRating && profile.feedback && (
              <div className="feedback-section">
                <p><strong>Your Feedback:</strong></p>
                <p className="feedback-text">{profile.feedback}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const RatingModal = ({ profile, onClose, onRate }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showFeedbackError, setShowFeedbackError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitRating = async () => {
    if (rating <= 2 && !feedback.trim()) {
      setShowFeedbackError(true);
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onRate(rating, feedback);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rating-modal-overlay">
      <div className="rating-modal">
        <h3>Rate {profile.tutorName}</h3>
        <div className="star-rating">
          {[1, 2, 3, 4, 5].map(star => (
            <span 
              key={star} 
              onClick={() => setRating(star)}
              className={star <= rating ? 'active' : ''}
            >
              ★
            </span>
          ))}
        </div>
        {rating <= 2 && (
          <div className="low-rating-warning">
            <p>Please provide feedback about your experience to help the tutor improve.</p>
          </div>
        )}
        <textarea 
          placeholder={rating <= 2 ? "Required feedback" : "Optional feedback"}
          value={feedback}
          onChange={(e) => {
            setFeedback(e.target.value);
            setShowFeedbackError(false);
          }}
        />
        {showFeedbackError && (
          <p className="feedback-error">Feedback is required for ratings of 2 stars or below</p>
        )}
        <div className="rating-modal-actions">
          <button onClick={onClose} disabled={isSubmitting}>Cancel</button>
          <button 
            onClick={handleSubmitRating} 
            disabled={rating === 0 || isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
