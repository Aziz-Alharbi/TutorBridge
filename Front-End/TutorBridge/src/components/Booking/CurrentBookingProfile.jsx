import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import MoreInfoModal from "./MoreInfoModal";
import profileImage from "../../assets/User.jpeg";
import starImage from "../../assets/Star.png";

import { useNavigate } from "react-router-dom";

function CurrentBookingProfile({ tutor, booking }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [selectedTutor, setSelectedTutor] = useState(null);  // State for modal tutor

  const handleOpenModal = (tutor) => {
    setSelectedTutor(tutor);
    setOpen(true);
  };

  
  return (


    <div className=" my-3" style={{ marginTop: '5px'}}>
      <div key={tutor.id} className="mb-3 p-3 border rounded bg-white ">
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
            <h4 className="fw-bold">{tutor.firstName} {tutor.lastName}</h4>
          </div>

          <div className="col-6">
          <h4 className="border rounded p-2">
                {booking.day || "No booking day"} at {booking.time || "No booking time"}
              </h4>
            <div className="d-flex justify-content-around" >


              <button className="fw-bold " onClick={() => navigate(`/message`)}  style={{ padding: "5px 5px", backgroundColor: "#06485e", color: "white" }}>
                Message me
              </button>



              
              <button className="btn btn-success fw-bold" onClick={() => navigate(`/calendar/${tutor.id}`)}>
                Book me
              </button>
              
              
              

              <button className="btn btn-secondary fw-bold" onClick={() => handleOpenModal(tutor)}>
                More
              </button>
              {selectedTutor && (
                  <MoreInfoModal open={open} handleClose={() => setOpen(false)} tutor={selectedTutor} />
)}            </div>
          </div>




          <div className="col-3 text-center">
            {/* <div className="rounded-circle bg-warning mx-auto" style={{ width: "100px", height: "100px", backgroundSize: "cover", backgroundImage: `url(${starImage})`}}></div>
            <h4 className="fw-bold">{tutor.rating}</h4> */}

            {booking.status}
          </div>
        </div>
      </div>







      {/* Modal with dynamic tutor data */}
      {selectedTutor && (
        <MoreInfoModal 
          open={open} 
          handleClose={() => setOpen(false)} 
          tutor={selectedTutor} 
        />
      )}
    </div>
  );
}

export default CurrentBookingProfile;
