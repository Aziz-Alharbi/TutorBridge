import React, { useState, useEffect } from 'react';
import StudentCalendar from '/src/components/Booking/StudentCalendar';
import TutorCalendar from '/src/components/Booking/TutorCalendar';
import CurrentBooking from '/src/components/Booking/CurrentBookings';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useParams } from 'react-router-dom';
import UserRoleSwitcher from "../Search/UserRoleSwitcher";

import axios from 'axios';
import MoreInfoModal from './MoreInfoModal';


const Content = () => {
  const [activeView, setActiveView] = useState('Tutor');
  const { tutorId } = useParams();  // Get tutorId from URL
  const [tutor, setTutor] = useState(null);


  const [data, setData] = useState([]);
  
 
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "");
  const [selectedId, setSelectedId] = useState("");




  useEffect(() => {
    axios.get(`http://localhost:8080/api/tutors/${tutorId}`)
      .then((response) => {
        setTutor(response.data);
      })
      .catch((error) => {
        console.error("Error fetching tutor:", error);
      });
  }, [tutorId]);


  useEffect(() => {
    fetch(`http://localhost:8080/api/data?role=${userRole}&id=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setData(data);
        } else {
          setData([]); // Prevents errors if response is not an array
        }
      })
      .catch((err) => {
        console.error("Error fetching data:", err);
        setData([]);
      });
  }, [userRole, selectedId]);









  return (

    
    <>

          <UserRoleSwitcher onRoleChange={setUserRole} onIdChange={setSelectedId} />

          <h2>Data for {userRole} (ID: {selectedId})</h2>


      {/* Header Buttons */}

      {/* <div className= " bg-light container round border mt-4 border-dark p-3" style= {{ width: '17vw', height: '10vh', marginRight: '35px', float: 'right'}} > 

        <h4> - Click on your slots </h4>
        
        </div> */}

        {userRole === "student" ? (
        <div>
      <div className="d-flex justify-content-center my-3" >

    <div className="d-inline-flex p-4 " >
    <button
      className={`btn btn-outline-dark me-2 ${activeView === 'My Booking' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('My Booking')}> Current Bookings
    </button>
    
    <button
      className={`btn btn-outline-dark ${activeView === ' Student calendar' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('student calendar')}> My Calendar
    </button>


     </div>


    </div>
        </div>
      ) : (
        <div>
          <div className="d-flex justify-content-center my-3" >

    <div className="d-inline-flex p-4 " >
    <button
      className={`btn btn-outline-dark me-2 ${activeView === 'Requests' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('Requests')}> Requests
    </button>
    
    <button
      className={`btn btn-outline-dark ${activeView === 'Tutor Calendar' ? 'active bg-light text-dark' : ''}`} style = {{ fontSize: '30px'}}
      onClick={() => setActiveView('Tutor Calendar')}> My Calendar
    </button>


     </div>


    </div>
        </div>
      )}


      






      {/* Heading Section */}
      <div className="text-center mb-4" >
      {activeView === 'My Booking' && <h2 className="fw-bold">Current Bookings</h2>}
      
      </div>

        {activeView === 'student calendar' && (
          <div className="mb-4 ">
            <StudentCalendar />
          </div>
        )} 

      {/* Content Section */}
        {activeView === 'My Booking' && (

             <div className="mb-4 ">
              <CurrentBooking/>
             </div>


        )}




         <div className="text-center mb-4" >
      {activeView === 'Requests' && <h2 className="fw-bold"> Requests </h2>}
      
      </div>

        {activeView === 'Tutor Calendar' && (
          <div className="mb-4 ">
    <TutorCalendar tutorId={selectedId} userRole={userRole} viewMode="owner"/>  {/* Pass selectedId here */}
    </div>
        )} 

      {/* Content Section */}
        {activeView === 'Requests' && (

             <div className="mb-4 ">
              <CurrentBooking/>
             </div>


        )}

     

      

      
    </>
  );
};

export default Content;











