import React, { useState } from "react";
import "../styles/SignIn.css"; // Ensure the path is correct

const SignIn = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="sign-in-container">
      {/* Navbar */}
      <header className="navbar">
        <div className="logo">TutorBridge</div>
        <div className="profile-icon">👤</div>
      </header>

      {/* Card Container */}
      <div className="card-container">
        <div className="tabs">
          <button
            className={`tab-button ${isLogin ? "active" : ""}`}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>
          <button
            className={`tab-button ${!isLogin ? "active" : ""}`}
            onClick={() => setIsLogin(false)}
          >
            Register
          </button>
        </div>

        {/* Forms */}
        {isLogin ? (
          <form>
            <input type="email" placeholder="Email" className="input-field" />
            <input type="password" placeholder="Password" className="input-field" />
            <button type="submit" className="submit-button">Sign In</button>
          </form>
        ) : (
          <form>
            <input type="text" placeholder="Username" className="input-field" />
            <input type="email" placeholder="Email" className="input-field" />
            <input type="password" placeholder="Password" className="input-field" />
            <button type="submit" className="submit-button">Register</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default SignIn;
