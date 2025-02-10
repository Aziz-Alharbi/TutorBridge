import React from "react";
import './app.css';

function App() {
  return (
    <div>
      <header className="header">TutorBridge</header>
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
        <div className="card">
          <h3>Module Selection</h3>
          <ul>
            <li>Algorithms and their Applications</li>
            <li>Usability Engineering</li>
            <li>Software Development</li>
            <li>Programming</li>
          </ul>
        </div>
        <div className="card">
          <h3>Goals and Needs</h3>
          <ul>
            <li>Complete all modules by the end of the uni year to the best of my ability</li>
            <li>Achieve at least 70% in every module</li>
            <li>Develop an understand in Java</li>
            <li>Access additional resources for advanced topics such as network</li>
            <li>Participate in regular mentoring and feedback sessions</li>
            <li>Engage throughly in my group project for practical experience</li>
          </ul>
        </div>
      </div>
      <footer className="footer">
        © 2025 TutorBridge. All rights reserved.
        <a href="#about-us" style={{ color: "white", textDecoration: "underline" }}>
          About Us
        </a>
      </footer>
    </div>
  );
}

export default App;
