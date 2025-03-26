import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student"
  });
  const [errors, setErrors] = useState({});

  const validateEmail = (email) => {
    return /^[a-zA-Z0-9._%+-]+@brunel\.ac\.uk$/.test(email);
  };

  const validatePassword = (password) => {
    return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!validateEmail(formData.email)) newErrors.email = "Please enter a valid Brunel University email address";
    if (!validatePassword(formData.password)) newErrors.password = "Password must be at least 8 characters, include a letter, a number, and a special character";
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    
    console.log("Submitting registration form:", formData); // Debugging log

    try {
      const response = await fetch("http://localhost:8080/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          role: formData.role
        }),
      });

      console.log("Response received:", response); // Debugging log

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        navigate("/signin"); // Redirect to sign-in page after successful registration
      } else {
        if (typeof data === 'object' && !data.message) {
          setErrors(data);
        } else {
          alert(data.message || "Registration failed!");
        }
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Registration failed! Server might be unavailable.");
    }
  };

  return (
    <div className="register-container">

      <header className="navbar">
        <a className="logo">TutorBridge</a>
      </header>

      <div className="main-content">
        <div className="card-container">
          <h2 className="form-title">Create Account</h2>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                className="input-field"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              {errors.firstName && <p className="error">{errors.firstName}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                className="input-field"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
              {errors.lastName && <p className="error">{errors.lastName}</p>}
            </div>

            <div className="input-group">
              <input
                type="email"
                name="email"
                placeholder="Brunel Email"
                className="input-field"
                value={formData.email}
                onChange={handleChange}
                required
              />
              {errors.email && <p className="error">{errors.email}</p>}
            </div>

            <div className="input-group">
              <input
                type="password"
                name="password"
                placeholder="Password"
                className="input-field"
                value={formData.password}
                onChange={handleChange}
                required
              />
              {errors.password && <p className="error">{errors.password}</p>}
            </div>

            <div className="input-group">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                className="input-field"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              {errors.confirmPassword && <p className="error">{errors.confirmPassword}</p>}
            </div>

            <div className="input-group">
              <select
                name="role"
                className="input-field"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="student">Student</option>
                <option value="tutor">Tutor</option>
              </select>
            </div>

            <button type="submit" className="submit-button">
              Register
            </button>

            <p className="register-link">
              Have an account? <a onClick={() => navigate('/signin')}>Sign in</a>
            </p>
          </form>
        </div>
      </div>

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} TutorBridge. All rights reserved.</p>
      </footer>

    </div>
  );
};

export default Register;
