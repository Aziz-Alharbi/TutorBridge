import React, { useState } from "react";
import "../styles/SignIn.css";


const SignIn = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="sign-in-container">
      <header className="navbar">
        <a className="logo">TutorBridge</a>
      </header>

      <div className="main-content">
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

          <form>
            {!isLogin && (
              <input
                type="text"
                placeholder="Username"
                className="input-field"
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              className="input-field"
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="input-field"
              required
            />
            <button type="submit" className="submit-button">
              {isLogin ? "Sign In" : "Register"}
            </button>
          </form>
        </div>
      </div>

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} TutorBridge. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default SignIn;