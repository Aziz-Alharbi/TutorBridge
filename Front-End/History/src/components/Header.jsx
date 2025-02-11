import React from "react";
import "./Header.css";

const Header = () => {
  return (
    <header className="tutor-header">
      <div className="header-content">
        <span className="logo">TutorBridge</span>
        <nav className="main-nav">
          <a href="#home">Home</a>
          <a href="#booking">Booking</a>
          <a href="#progress">Progress</a>
          <a href="#subscriptions">Subscriptions</a>
          <a href="#history">History</a>
          <a href="#profile">Profile</a>
        </nav>
      </div>
    </header>
  );
};

export default Header;