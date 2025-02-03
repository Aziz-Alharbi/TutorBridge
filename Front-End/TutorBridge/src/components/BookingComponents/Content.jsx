import '/src/components/BookingComponents/Content.css'
import React, { useState } from 'react';
import Profile from '/src/components/BookingComponents/Profile'
import Calendar from '/src/components/BookingComponents/Calendar'



const Content = () => {
  const [activeView, setActiveView] = useState('search'); // Default view is 'search'

  return (
      <>

        {/* Second Part of Header */}
        <div className="top-part">
          {/* Heading Section */}
          <div className="Heading">
            {activeView === 'search' && <h2>Tutors List</h2>}
            {activeView === 'calendar' && <h2>My Calendar</h2>}
          </div>
  


          {/* Header Buttons */}
          <div className="header-buttons">
            <button
              className={`search-button ${activeView === 'search' ? 'active' : ''}`}
              onClick={() => setActiveView('search')}
            >
              Search
            </button>
            <button
              className={`calendar-button ${activeView === 'calendar' ? 'active' : ''}`}
              onClick={() => setActiveView('calendar')}
            >
              My Calendar
            </button>
          </div>
        </div>
  


        {/* Content Section */}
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
      </>
    );
  };


export default Content;
