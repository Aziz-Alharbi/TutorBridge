import React, { useState, useEffect } from 'react';
import Profile from '/src/components/Booking/Profilebox';
import 'bootstrap/dist/css/bootstrap.min.css';
import Submit from '../../assets/Submit.webp';
import Hired from '../../assets/Hired.webp';
import Review from '../../assets/Review.webp';
import Milestone from '../../assets/MileStone.png';
import Progress from '../../assets/Progress.png';
import Booking from '../../assets/Booking.webp';
import Profiles from '../../assets/Profile.png';
import Subscriptions from '../../assets/Subscriptions.webp';
import axios from "axios";
import UserRoleSwitcher from "./UserRoleSwitcher";

const Search = () => {
  const [tutors, setTutors] = useState([]);
  const [data, setData] = useState([]);
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "student");

  useEffect(() => {
    axios.get("http://localhost:8080/api/tutors")
      .then((response) => {
        setTutors(response.data);
      })
      .catch((error) => {
        console.error("Error fetching tutors:", error);
      });
  }, []);

  useEffect(() => {
    fetch(`http://localhost:8080/api/data?role=${userRole}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setData(data);
        } else {
          setData([]); // Prevents map error if response is not an array
        }
      })
      .catch((err) => {
        console.error("Error fetching data:", err);
        setData([]); // Handle errors gracefully
      });
  }, [userRole]);



  return (
    <>
    <div> 
      <UserRoleSwitcher onRoleChange={setUserRole} />
      <h2>Data for {userRole}</h2>

      {/* Common content for both roles */}
      <div>
        <div className="container d-flex flex-wrap justify-content-center gap-5" style={{ width: '40vw', minHeight: '60vh', marginTop: '10px' }}>

          <div className="container-2 text-center " style={{  height: '200px'}}>
          <a href="/Progress" ><div className="rounded rounded-border rounded-circle bg-secondary"
              style={{ width: "200px", height: "200px", backgroundSize: "cover", backgroundImage: `url(${Progress})` }}>
            </div></a>
            <h4 className="fw-bold">My progress</h4>
          </div>

          <div className="container-3 text-center " style={{ height: '200px' }}>
          <a href="/Subscriptions" ><div className="rounded rounded-border rounded-circle bg-light border border-dark"
              style={{ width: "200px", height: "200px", backgroundSize: "cover", backgroundImage: `url(${Subscriptions})` }}>
            </div></a>
            <h4 className="fw-bold">Subscribe</h4>
          </div>

          <div className="container-4 text-center " style={{  height: '200px'}}>
          <a href="/Booking" ><div className="rounded rounded-border rounded-circle bg-secondary"
              style={{ width: "200px", height: "200px", backgroundSize: "cover", backgroundImage: `url(${Booking})` }}>
            </div></a>
            <h4 className="fw-bold">View Bookings</h4>
          </div>

          <div className="container-5 text-center" style={{ height: '200px'}}>
          <a href="/Profile" ><div className="rounded rounded-border rounded-circle bg-secondary"
              style={{ width: "200px", height: "200px", backgroundSize: "cover", backgroundImage: `url(${Profiles})` }}>
            </div></a>
            <h4 className="fw-bold">Edit Profile</h4>
          </div>
        </div>
      </div>

      {/* Tutor Only Section */}
      {userRole === "tutor" && (
        <div className="container d-flex flex-wrap justify-content-center gap-4" style={{ width: '20vw'}}>
          <div className="container-6 text-center" style={{ marginTop: '30px', marginBottom: '50px' }}>
          <a href="/MileStone" ><div className="rounded rounded-border rounded-circle bg-secondary"
              style={{ width: "200px", height: "200px", backgroundSize: "cover", backgroundImage: `url(${Milestone})` }}>
            </div></a>
            <h4 className="fw-bold">Your Progress</h4>
          </div>
        </div>
      )}






      {/* Student Only Section */}
      {userRole === "student" && (
        <div>
          <div className="container rounded justify-content-between" style={{ width: '70vw', minHeight: '65vh', padding: '50px 0px', marginTop: '100px' }}>
            <h1 className="text-center mt-7 mb-4 fw-bold" style={{ marginTop: '0px' }}>TutorList</h1>
            <div className="d-flex justify-content-center">
              <input type="text" placeholder="Search tutors..." className="form-control mb-3"
                style={{ maxWidth: '70vw' }} />
            </div>

            <div className="d-flex justify-content-center" style={{ marginBottom: '100px' }}>
              <div className="bg-light p-4 rounded border" style={{ minWidth: "70vw", maxHeight: "60vh", overflowY: "auto" }}>
                {tutors.map((tutor) => (
                  <Profile key={tutor.id} tutor={tutor} />
                ))}
              </div>
            </div>
          </div>

          {/* Become a Tutor Section */}
          <div className="container mt-5 rounded justify-content-between" style={{ width: '70vw', marginBottom: '10px', minHeight: '65vh', padding: '50px 0px' }}>
            <h2 className="text-center fw-bold"> Become a tutor! </h2>
            <div className="d-flex container justify-content-between" style={{ width: '70vw', marginBottom: '50px', height: '45vh', padding: '50px 0px' }}>
              <div className="container-2" style={{ marginLeft: "0px" }}>
                <div className="rounded rounded-border rounded-circle bg-secondary"
                  style={{ width: "250px", height: "250px", backgroundSize: "cover", backgroundImage: `url(${Submit})` }}>
                </div>
                <h4 className="text-center fw-bold">Submit</h4>
              </div>

              <div className="container-3" style={{ marginLeft: "20px" }}>
                <div className="rounded rounded-border rounded-circle bg-secondary"
                  style={{ width: "250px", height: "250px", backgroundSize: "cover", backgroundImage: `url(${Review})` }}>
                </div>
                <h4 className="text-center fw-bold">Under review</h4>
              </div>

              <div className="container-3" style={{ marginLeft: "20px" }}>
                <div className="rounded rounded-border rounded-circle bg-secondary"
                  style={{ width: "250px", height: "250px", backgroundSize: "cover", backgroundImage: `url(${Hired})` }}>
                </div>
                <h4 className="text-center fw-bold">Hired</h4>
              </div>
            </div>
          </div>
        </div>
      )}
    </div> 
    </>
  );
};

export default Search;
