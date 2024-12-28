import '/src/components/Header.css'
import React, { useState } from 'react';
import Profile from '/src/components/Profile'
import Calendar from '/src/components/Calendar'
import Modal from '/src/components/Modal';


function Header() {
  const [activeView, setActiveView] = useState('search'); // Default view is 'search'
  

  return (
    <div>
      <div className="header">


      

        
        <div className="header-top">

        <div className="Footer-icons">

        <button className="Progress"
        onClick={() => (window.location.href = 'https://www.google.co.uk/')}> My Progress </button>

        <button className="Booking"
        onClick={() => (window.location.href = 'https://www.nhs.uk')}>My Booking </button>

        <button className="History"
        onClick={() => (window.location.href = 'https://www.w3schools.com/css/css_rwd_images.asp')}>My History </button>

  </div>

        <a href="/home" className="header-icon home-icon"></a>
        <a href="/profile" className="header-icon profile-icon"></a>
        </div>
      </div>





<div className='Second-part'>


      {/* Dynamic Heading */}
      <div className="Heading">
        {activeView === 'search' && <h2>Tutors List</h2>}
        {activeView === 'calendar' && <h2>My Calendar</h2>}
      </div>
      
      <div className="header-buttons">
        {/* Search Button */}
        <button
          className={`search-button ${activeView === 'search' ? 'active' : ''}`}
          onClick={() => setActiveView('search')}
        >
          Search
        </button>

        {/* Calendar Button */}
        <button
          className={`calendar-button ${activeView === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveView('calendar')}
        >
          My Calendar
        </button>
      </div>





      </div>





      {/* Dynamic Content */}
      <div className="content">
        {activeView === 'search' && (
          <div className="tutor-list">
            {/* Content for Tutors List */}
            <Profile />
          </div>
        )}
        {activeView === 'calendar' && (
          <div className="calendar">
            {/* Content for Calendar */}
            <Calendar />
          </div>
        )}
      </div>




      
      
    </div>
  );
}

export default Header;


