import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SignIn.css";

const SignIn = () => {
  const API_BASE_URL = "http://localhost:8080";
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const validateEmail = (email) => {
    return /^[a-zA-Z0-9._%+-]+@brunel\.ac\.uk$/.test(email);
  };

  const validatePassword = (password) => {
    return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let newErrors = {};

    if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid Brunel University email address";
    }

    if (!validatePassword(password)) {
      newErrors.password =
        "Password must be at least 8 characters, include a letter, a number, and a special character";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
        credentials: "include", // ✅ Ensures session cookie is sent and received
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Login failed");
      }

      const data = await response.json();
      console.log("Login response:", data);
      
      if (data.success) {
        localStorage.setItem("userRole", data.role);
        localStorage.setItem("userId", data.id);
        
        // Record the login
        try {
          await fetch(`${API_BASE_URL}/api/logins/record?userId=${data.id}`, {
            method: "POST"
          });
        } catch (error) {
          console.error("Error recording login:", error);
          // Don't block navigation if login recording fails
        }
        
        navigate("/home");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);
      alert(err.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="sign-in-container">
      <header className="navbar">
        <a className="logo">TutorBridge</a>
      </header>
      
      <div className="main-content">
        {/* Sign In Form - Left Side */}
        <div className="card-container">
<<<<<<< HEAD
          <div className="section-header">
            <h2 className="form-title">Sign In</h2>
          </div>
=======
          <h2 className="form-title">Sign In</h2>
>>>>>>> b336f607ca5f7ddb2ab9c52de0a7a1ddf5e3b15d
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="email"
                placeholder="Brunel Email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {errors.email && <p className="error">{errors.email}</p>}
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {errors.password && <p className="error">{errors.password}</p>}
            </div>
            <button type="submit" className="submit-button">
              Sign In
            </button>
            <p className="register-link">
              Don't have an account?{" "}
              <a onClick={() => navigate("/register")}>Create one now</a>
            </p>
          </form>
        </div>

        {/* About Us Section - Right Side */}
        <div className="card-container">
          <div className="section-header">
            <h2 className="form-title">About Us</h2>
          </div>
          <div className="about-content">
            <p className="about-text">
              TutorBridge is a dedicated platform connecting Brunel University students with qualified tutors. Our mission is to provide accessible, high-quality academic support.
            </p>
            
            <div className="foundation-info">
              <strong>Our Story</strong>: TutorBridge was founded in 2024 by a group of Brunel University Students who recognized the need for accessible, personalized academic support.
            </div>
            
            <h3 className="feature-heading">Expert Tutors</h3>
            <p className="feature-description">Connect with experienced tutors who excel in their fields of study.</p>
            
            <h3 className="feature-heading">Flexible Scheduling</h3>
            <p className="feature-description">Book sessions that fit your busy academic calendar.</p>
            
            <h3 className="feature-heading">Subject Variety</h3>
            <p className="feature-description">Find help across a wide range of university courses and subjects.</p>
          </div>
        </div>
      </div>
      
      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} TutorBridge. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default SignIn;