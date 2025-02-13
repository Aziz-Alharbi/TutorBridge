import React, { useState } from 'react';
import Profile from '/src/components/Booking/ProfileBox';
import Calendar from '/src/components/Booking/Calendar';
import 'bootstrap/dist/css/bootstrap.min.css';

const Content = () => {
  const [activeView, setActiveView] = useState('Tutor');

  return (
    <>
      {/* Header Buttons */}

      <div className="d-flex justify-content-center my-3">

  <div className="d-inline-flex p-4 ">
    <button
      className={`btn btn-outline-dark me-2 ${activeView === 'Tutor' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('Tutor')}
    >
      Tutor Calendar
    </button>
    <button
      className={`btn btn-outline-dark ${activeView === 'calendar' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('calendar')}
    >
      My Calendar
    </button>
  </div>
</div>









      {/* Heading Section */}
      <div className="text-center mb-4">
        {activeView === 'Tutor' && <h2 className="fw-bold">Tutor Calendar</h2>}
        {activeView === 'calendar' && <h2 className="fw-bold">My Calendar</h2>}
      </div>






      {/* Content Section */}
      <div className="container">
        {activeView === 'Tutor' && (
             
             <div className="mb-4 ">
              <Profile />
             </div>


        )}

        {activeView === 'calendar' && (
          <div className="mb-4 ">
            <Calendar />
          </div>
         )} 
      </div>
    </>
  );
};

export default Content;
