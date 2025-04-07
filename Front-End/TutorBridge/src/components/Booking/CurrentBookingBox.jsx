import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
 import MoreInfoBox from "./MoreInfoBox";
import profileImage from "../../assets/User.jpeg";
import starImage from "../../assets/Star.png";

import { useNavigate } from "react-router-dom";

function CurrentBookingBox({ student, booking }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [selectedStudent, setSelectedStudent] = useState(null);  // State for modal tutor


  const handleOpenModal = (student) => {
    setSelectedStudent(student);
    setOpen(true);
  };

  const approveBooking = () => {
    fetch(`http://localhost:8080/api/bookings/status/${booking.id}?status=confirmed`, {
      method: "PUT"
    })
      .then(() => {
        alert("Booking approved");
        // Optionally update UI, e.g., show green or refresh
      })
      .catch(err => console.error("Error approving:", err));
  };
  
  const rejectBooking = () => {
    fetch(`http://localhost:8080/api/bookings/${booking.id}`, {
      method: "DELETE"
    })
      .then(() => {
        alert("Booking rejected");
        // Optionally update UI, e.g., remove from list
      })
      .catch(err => console.error("Error rejecting:", err));
  };
  
  return (


    <div className=" my-3" style={{ marginTop: '5px'}}>
      <div key={student.id} className="mb-3 p-3 border rounded bg-white ">
        <div className="row align-items-center">
          <div className="col-3 text-center">
            <div
              className="rounded-circle bg-secondary mx-auto"
              style={{
                width: "100px",
                height: "100px",
                backgroundSize: "cover",
                backgroundImage: `url(${profileImage})`,
              }}
            ></div>
            
            <h4 className="fw-bold"> {student.firstName} {student.lastName}</h4>
          </div>

          <div className="col-6">
            

              <h4 className="border rounded p-2">
                {booking.day || "No booking day"} at {booking.time || "No booking time"}
              </h4>

              

            
            <div className="d-flex justify-content-around" >


              <button className="fw-bold " onClick={() => navigate(`/message`)}  style={{ padding: "5px 5px", backgroundColor: "#06485e", color: "white" }}>
                Message me
              </button>


              <button className="fw-bold btn btn-warning" style={{ padding: "10px 10px",  color: "white" }} onClick={rejectBooking}>
                Reject
              </button>


              <button className="fw-bold btn btn-success" style={{ padding: "10px 10px",  color: "white" }} onClick={approveBooking}>
                Approve
              </button>

              
              
              

              <button className="btn btn-secondary fw-bold" onClick={() => handleOpenModal(student)}>
                More
              </button>
              {selectedStudent && (
                  <MoreInfoBox open={open} handleClose={() => setOpen(false)} student={selectedStudent} booking={booking}/>
)}            </div>
          </div>




          <div className="col-3 text-center">
            {/* <div className="rounded-circle bg-warning mx-auto" style={{ width: "100px", height: "100px", backgroundSize: "cover", backgroundImage: `url(${starImage})`}}></div>
            <h4 className="fw-bold">{student.rating}</h4> */}

            {booking.status}
          </div>
        </div>
      </div>







      {/* Modal with dynamic tutor data */}
      {/* {selectedStudent && (
        <MoreInfoBox 
          open={open} 
          handleClose={() => setOpen(false)} 
          tutor={selectedStudent} 
        />
      )} */}
    </div>
  );
}

export default CurrentBookingBox;


