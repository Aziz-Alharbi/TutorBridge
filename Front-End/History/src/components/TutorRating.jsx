import React, { useState } from 'react';
import './TutorRating.css';

const StudentProfile = () => {
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [students, setStudents] = useState([
    {
      id: 1,
      name: 'Roger Marcus',
      email: 'demo@example.invalid',
      year: 'Tutor:Computer Science',
      rating: 4,
      description: 'I am passionate about civil engineering, I have excelled in my 1st and 2nd year...'
    },
    {
      id: 2,
      name: 'Hamza Yunus',
      email: 'demo@example.invalid',
      year: 'Tutor',
      rating: 5,
      description: 'Test TEST test ...'
    },
    {
      id: 3,
      name: 'Emma Thompson',
      email: 'demo@example.invalid',
      year: 'Tutor',
      rating: 4.7,
      description: 'Specialized in thermodynamics and reaction kinetics. Passionate about helping others understand complex concepts.'
    },
    {
      id: 4,
      name: 'James Wilson',
      email: 'demo@example.invalid',
      year: 'Tutor:Mathematics',
      rating: 4.9,
      description: 'Mathematics specialist with 5+ years of tutoring experience. Expert in calculus and linear algebra.'
    }
  ]);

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

  const handleRating = (rating, feedback) => {
    setStudents(prevStudents =>
      prevStudents.map(student =>
        student.id === selectedProfile.id
          ? { ...student, rating, feedback }
          : student
      )
    );
    handleCloseRatingModal();
    handleBackToList();
  };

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
    />
  </>
) : (
  <>
    <h2 className="tutor-profiles-title">History</h2>
    <ProfileListView
      students={students}
      onSelectProfile={handleSelectProfile}
    />
  </>
)}

      {isRatingModalOpen && (
        <RatingModal
          profile={selectedProfile}
          onClose={handleCloseRatingModal}
          onRate={handleRating}
        />
      )}
    </div>
  );
};

const ProfileListView = ({ students, onSelectProfile }) => (
  <div className="profile-list-container">
    {students.map(student => (
      <div 
        key={student.id} 
        className="profile-card"
        onClick={() => onSelectProfile(student)}
      >
        <div className="profile-header">
          <div className="profile-year">{student.year}</div>
          <div className="profile-rating">★ {student.rating}</div>
        </div>
        <div className="profile-content">
          <div className="profile-icon">👤</div>
          <div className="profile-details">
            <h3>{student.name}</h3>
            <p>{student.description} <span className="view-more">view more</span></p>
          </div>
        </div>
        <button className="contact-button">Contact</button>
      </div>
    ))}
  </div>
);

const ProfileDetailView = ({ profile, onOpenRating }) => {
  return (
    <div className="profile-detail-container">
      <div className="profile-detail-header">
        <div className="profile-detail-year">{profile.year}</div>
        <div className="profile-detail-rating">★ {profile.rating}</div>
      </div>
      <div className="profile-detail-content">
        <div className="profile-detail-icon">👤</div>
        <div className="profile-detail-info">
          <h3>{profile.name}</h3>
          <p>{profile.email}</p>
        </div>
        <div className="profile-detail-actions">
          <button className="rate-button" onClick={onOpenRating}>Rate</button>
          <button className="contact-button">Contact</button>
        </div>
      </div>
      <div className="history-items">
        <div className="history-item">History Item 1</div>
        <div className="history-item">History Item 2</div>
      </div>
    </div>
  );
};

const RatingModal = ({ profile, onClose, onRate }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showFeedbackError, setShowFeedbackError] = useState(false);

  const handleSubmitRating = () => {
    if (rating <= 2 && !feedback.trim()) {
      setShowFeedbackError(true);
      return;
    }

    onRate(rating, feedback);
  };

  return (
    <div className="rating-modal-overlay">
      <div className="rating-modal">
        <h3>Rate {profile.name}</h3>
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
          placeholder="Optional feedback"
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
          <button onClick={onClose}>Cancel</button>
          <button 
            onClick={handleSubmitRating} 
            disabled={rating === 0}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;