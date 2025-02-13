import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import MoreInfoModal from "./MoreInfoModal";
import profileImage from "../../assets/User.jpeg";
import starImage from "../../assets/Star.png";
import Calendar from '/src/components/Booking/Calendar';
import { useNavigate } from 'react-router-dom';


function Profile() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  

  return (
    <div className="container my-3 p-3 border rounded bg-white">
      <div className="row align-items-center">
        {/* Photo */}
        <div className="col-3 text-center">
          <div
            className="rounded-circle bg-secondary"
            style={{
              width: "100px",
              height: "100px",
              backgroundSize: "cover",
              backgroundImage: `url(${profileImage})`,
            }}
          ></div>
          <h5 className="fw-bold mt-2">Mohammed</h5>
        </div>

        {/* Info and Star */}
        <div className="col-6">
          <p className="border rounded p-2">
            I am passionate about civil engineering, I have excelled in my 1st
            and 2nd year...
          </p>
          <div className="d-flex justify-content-around">
            <button
              className="btn btn-success fw-bold"
              style={{ padding: "10px 10px" }}
            >
              Message me
            </button>

            <button
              className="btn btn-success fw-bold"
              style={{ padding: "10px 10px" }}
              onClick={() => navigate('/Booking')}

            >
              Book me
              
            </button>
            
            
            
            <button
              className="btn btn-secondary fw-bold"
              style={{ padding: "10px 20px" }}
              onClick={() => setOpen(true)}
            >
              More
            </button>
            <MoreInfoModal open={open} handleClose={() => setOpen(false)} />
          </div>
        </div>

        {/* Rating */}
        <div className="col-3 text-center">
          <div
            className="rounded-circle bg-warning mx-auto"
            style={{
              width: "100px",
              height: "100px",
              backgroundSize: "cover",
              backgroundImage: `url(${starImage})`
            }}
          ></div>
          <h4 className="fw-bold mt-2">3.4</h4>
        </div>
      </div>
    </div>
  );
}

export default Profile;
