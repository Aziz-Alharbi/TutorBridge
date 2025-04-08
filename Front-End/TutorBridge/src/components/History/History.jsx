import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentDashboard from './StudentDashboard';
import TutorDashboard from './TutorDashboard';
import './History.css';

const History = () => {
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Get the user role from localStorage that was set during sign in
    const storedUserRole = localStorage.getItem('userRole');
    
    if (!storedUserRole) {
      // If no role is found, redirect to sign in page
      navigate('/');
      return;
    }
    
    console.log("User role from localStorage:", storedUserRole);
    setUserRole(storedUserRole);
    setLoading(false);
  }, [navigate]);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="history-page">
      {userRole === 'student' ? (
        <StudentDashboard />
      ) : userRole === 'tutor' ? (
        <TutorDashboard />
      ) : (
        // Fallback in case of an unexpected role
        <div className="error-message">
          Unknown user role: {userRole}. Please sign in again.
        </div>
      )}
    </div>
  );
};

export default History;