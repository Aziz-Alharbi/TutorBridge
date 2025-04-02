import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SignIn.css";

const SignIn = () => {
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
      newErrors.password = "Password must be at least 8 characters, include a letter, a number, and a special character";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      // if (data.success) {
      //   alert(data.message);
      //   navigate("/Search");
      // } else {
      //   alert(data.message);
      // }

      console.log("Login response:", data);


      if 
       (data.success) 
      {
        localStorage.setItem("userRole", data.role);
        localStorage.setItem("userId", data.id);
        navigate("/home"); 
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Something went wrong.");
    }
  }


  //     if (response.status === 200) {
  //       navigate("/Home");
  //     } else {
  //       alert("Login failed");
  //     }


  //   } catch (error) {
  //     console.error("Login error:", error);
  //     alert("An error occurred. Please try again later.");
  //   }
  // };

  return (
    <div className="sign-in-container">
      <header className="navbar">
        <a className="logo">TutorBridge</a>
      </header>
      <div className="main-content">
        <div className="card-container">
          <h2 className="form-title">Sign In</h2>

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

        
      </div>
      <footer className="footer">
          <p>&copy; {new Date().getFullYear()} TutorBridge. All rights reserved.</p>
        </footer>
    </div>
  );
};

export default SignIn;
