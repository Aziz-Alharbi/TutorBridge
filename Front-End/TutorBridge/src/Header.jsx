import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { Link, useNavigate } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
    localStorage.removeItem("selectedStudent");
    localStorage.removeItem("selectedStudentId");
    navigate("/signin");
  };

  return (
    <header className="custom-header" style={{ backgroundColor: '#4c7ca6' }} >
      <div className="container-fluid d-flex align-items-center justify-content-between">

        <a className="text-white fw-bold fs-3 text-decoration-none">TutorBridge</a>

        <nav className="navbar navbar-expand-md">
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav align-items-center">
              <li className="nav-item">
                <a href="/Home" className="nav-link text-white" style={{ fontSize: '20px' }}>Home</a>
              </li>
              <li className="nav-item">
                <Link to="/Booking" className="nav-link text-white" style={{ fontSize: '20px' }}>Booking</Link>
              </li>
              <li className="nav-item">
                <Link to="/progress" className="nav-link text-white" style={{ fontSize: '20px' }}>Progress</Link>
              </li>
              <li className="nav-item">
                <Link to="/Message" className="nav-link text-white" style={{ fontSize: '20px' }}>Message</Link>
              </li>
              <li className="nav-item">
                <Link to="/subscriptions" className="nav-link text-white" style={{ fontSize: '20px' }}>Subscriptions</Link>
              </li>
              <li className="nav-item">
                <Link to="/History" className="nav-link text-white" style={{ fontSize: '20px' }}>History</Link>
              </li>
              <li className="nav-item">
                <Link to="/Faq" className="nav-link text-white" style={{ fontSize: '20px' }}>FAQ</Link>
              </li>
              <li className="nav-item">
                <Link to="/Contact" className="nav-link text-white" style={{ fontSize: '20px' }}>Contact Us</Link>
              </li>
              <li className="nav-item">
                <a href="/Profile" className="nav-link text-white" style={{ fontSize: '20px' }}>Profile</a>
              </li>

              {/* Logout Button */}
              <li className="nav-item">
                <button onClick={handleLogout} className="btn btn-danger ms-3">
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
