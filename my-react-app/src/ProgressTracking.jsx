import React from 'react';

function MyComponent() {
  return (
    <div>
      <header className="header">
        TutorBridge
      </header>
      <div className="nav-bar">
        <a href="#home">Home</a>
        <a href="#about-us">About Us</a>
        <a href="#booking">Booking</a>
        <a href="#progress-tracking" className="text-blue-600">Progress Tracking</a>
        <a href="#subscriptions">Subscriptions</a>
        <a href="#history">History</a>
        <a href="#profile">Profile</a>
      </div>
      <div className="content">
        <div className="card">
          <h3>Progress Overview</h3>
          <canvas id="progressChart"></canvas>
        </div>
        <div className="card">
          <h3>Grades</h3>
          <canvas id="gradesChart"></canvas>
        </div>
        {/* More cards can be added here */}
      </div>
      <footer className="footer">
        © 2025 TutorBridge. All rights reserved. <a href="#about-us" style={{ color: 'white', textDecoration: 'underline' }}>About Us</a>
      </footer>
    </div>
  );
}

export default ProgressTracking;
