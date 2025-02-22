import React, { useState, useEffect } from 'react';
import StudentCalendar from '/src/components/Booking/StudentCalendar';
import CurrentBooking from '/src/components/Booking/CurrentBookings';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useParams } from 'react-router-dom';

import axios from 'axios';
import MoreInfoModal from './MoreInfoModal';


const Content = () => {
  const [activeView, setActiveView] = useState('Tutor');
  const { tutorId } = useParams();  // Get tutorId from URL
  const [tutor, setTutor] = useState(null);


  useEffect(() => {
    axios.get(`http://localhost:8080/api/tutors/${tutorId}`)
      .then((response) => {
        setTutor(response.data);
      })
      .catch((error) => {
        console.error("Error fetching tutor:", error);
      });
  }, [tutorId]);


  return (

    
    <>
      {/* Header Buttons */}

      <div className= " bg-light container round border mt-4 border-dark p-3" style= {{ width: '17vw', height: '10vh', marginRight: '35px', float: 'right'}} > 

        <h4> - Click on your slots </h4>
        
        </div>

      <div className="d-flex justify-content-center my-3" >

      <div className="d-inline-flex p-4 " style={{marginLeft: '270px'}}>
    <button
      className={`btn btn-outline-dark me-2 ${activeView === 'Tutor' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('Tutor')}
    >
      Current Bookings
    </button>
    <button
      className={`btn btn-outline-dark ${activeView === 'calendar' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('calendar')}
    >
      Student Calendar
    </button>




  </div>


</div>






      {/* Heading Section */}
      <div className="text-center mb-4" >
      {activeView === 'Tutor' && <h2 className="fw-bold">Current Bookings</h2>}
      
      </div>






        {activeView === 'calendar' && (
          <div className="mb-4 ">
            <StudentCalendar />
          </div>
        )} 




      {/* Content Section */}
        {activeView === 'Tutor' && (

             <div className="mb-4 ">
              <CurrentBooking/>
             </div>


        )}

     

      

      
    </>
  );
};

export default Content;
