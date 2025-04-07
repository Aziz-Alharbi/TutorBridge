import React, { useState, useEffect } from 'react';
import CurrentBookingProfile from '/src/components/Booking/CurrentBookingProfile';
import 'bootstrap/dist/css/bootstrap.min.css';


import axios from "axios";



const CurrentBookings = () => {
  const [tutors, setTutors] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8080/api/bookings/current")
    .then((response) => {
        setTutors(response.data);
      })
      .catch((error) => {
        console.error("Error fetching tutors:", error);
      });
  }, []);
  return (

    
    <>


      <div className="d-flex justify-content-center" style= {{marginBottom:'100px'}}>
      <div className="bg-light p-4 rounded border" style={{ minWidth: "70vw", maxHeight: "60vh", minHeight: "40vh", overflowY: "auto" }}>
        
        
      
        
      {tutors.length > 0 ? (
        tutors.map((tutor) => (
          <CurrentBookingProfile key={tutor.id} tutor={tutor} />
        ))
      ) : (
        <h4 className="text-center fw-bold mt-3"> You don't have any bookings </h4>
      )}
        
        
      </div>
      </div>


    </>

        );
    };

export default CurrentBookings;