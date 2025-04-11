import React, { useState, useEffect } from 'react';
import CurrentBookingProfile from '/src/components/Booking/CurrentBookingProfile';
import 'bootstrap/dist/css/bootstrap.min.css';
import CurrentBookingBox from '/src/components/Booking/CurrentBookingBox';



import axios from "axios";



const CurrentBookings = () => {
  const [tutors, setTutors] = useState([]);
  const [people, setPeople] = useState([]);
  const userRole = localStorage.getItem("userRole"); // make sure the key matches your actual localStorage

  //console.log(localStorage.getItem("userRole")); // shows user
  
  const userId = localStorage.getItem("userId");


  useEffect(() => {
    const fetchData = async () => {
      const url = `http://localhost:8080/api/bookings/${userRole}/${userId}`;

          try {
        const res = await axios.get(url);
        const enriched = res.data
        .filter(entry => entry.booking.status !== "old")

        .map((entry) => {
          if (userRole === "student") return { tutor: entry.tutor, booking: entry.booking };
          if (userRole === "tutor") return { student: entry.student, booking: entry.booking };

        });
        setPeople(enriched);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      }
    };
  
    fetchData();
  }, []);
  

  return (

    
    <>


      <div className="d-flex justify-content-center" style= {{marginBottom:'100px'}}>
      <div className="bg-light p-4 rounded border" style={{ minWidth: "70vw", maxHeight: "60vh", minHeight: "40vh", overflowY: "auto" }}>
        
        
      
        
  



      {
        Array.isArray(people) && people.length > 0 ? (
          userRole === "student" ? (
            people.map(({ tutor, booking }) => (
              <CurrentBookingProfile key={tutor.id} tutor={tutor} booking={booking} />
            ))
          ) : (
            // people.map(({student , booking}) => (
              
            //   <CurrentBookingBox key={student.id} student={student} booking={booking}/>
            // ))

            people.map(({ student, booking }) => {
              if (!student) return null;
              return <CurrentBookingBox key={student.id} student={student} booking={booking} />;
            })
            
          )
        ) : (
          <h4 className="text-center fw-bold mt-3">You don't have any bookings</h4>
        )}



        



      </div>



      </div>


    </>

        );
    };

export default CurrentBookings;