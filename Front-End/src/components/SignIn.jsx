import React, { useState } from "react";
import "../styles/SignIn.css";

const SignIn = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  // Function to validate Brunel University email
  const validateEmail = (email) => {
    return /^[a-zA-Z0-9._%+-]+@brunel\.ac\.uk$/.test(email);
  };

  // Function to validate password strength
  const validatePassword = (password) => {
    return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};

    // Validate email
    if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid Brunel University email address.";
    }

    // Validate password
    if (!validatePassword(password)) {
      newErrors.password =
        "Password must be at least 8 characters, include a letter, a number, and a special character.";
    }

    // Set errors if validation fails
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      setErrors({});
      alert(isLogin ? "Sign In Successful!" : "Registration Successful!");
    }
  };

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
              onClick={() => {
                setIsLogin(true);
                setErrors({});
              }}
            >
              Login
            </button>
            <button
              className={`tab-button ${!isLogin ? "active" : ""}`}
              onClick={() => {
                setIsLogin(false);
                setErrors({});
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {errors.email && <p className="error">{errors.email}</p>}

            <input
              type="password"
              placeholder="Password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {errors.password && <p className="error">{errors.password}</p>}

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
