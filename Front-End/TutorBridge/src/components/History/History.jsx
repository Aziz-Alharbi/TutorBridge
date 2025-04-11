import React, { useState, useEffect } from 'react';
import StudentDashboard from './StudentDashboard';
import TutorDashboard from './TutorDashboard';
import './History.css';

const History = () => {
  const [userRole, setUserRole] = useState('student'); // Default to student view
  // In a real app, you would fetch the current user's role
  
  const toggleUserRole = () => {
    // This is just for development/testing purposes
    // In a real app, this would be determined by the logged-in user
    setUserRole(prev => prev === 'student' ? 'tutor' : 'student');
  };

  return (
    <div className="history-page">
      {/* Dev toggle - would be removed in production */}
      <div className="dev-toggle">
        <button onClick={toggleUserRole} className="toggle-button">
          Switch to {userRole === 'student' ? 'Tutor' : 'Student'} View (Dev Only)
        </button>
      </div>
      
      {userRole === 'student' ? (
        <StudentDashboard />
      ) : (
        <TutorDashboard />
      )}
    </div>
  );
};

export default History;