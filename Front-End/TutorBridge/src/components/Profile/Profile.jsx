import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    degreeProgram: "",
    yearOfStudy: "",
    bio: "",
    profilePicture: null,
  });

  const [errors, setErrors] = useState({});

  const degreeOptions = [
    "Advanced Clinical Practice", "Aerospace Engineering", "Anthropology", "Art Psychotherapy",
    "Arts and Health", "Biomedical Sciences", "Business School", "Chemical Engineering",
    "Civil Engineering", "Clinical Education", "Computer Science", "Creative Writing",
    "Criminology", "Design School", "Digital Media", "Economics and Finance",
    "Education", "Education-pgce", "Electronic and Electrical Engineering", "English",
    "Environmental Sciences", "Film Studies", "Games Design", "Geography", "Global Challenges",
    "History", "Journalism", "Law", "Life Sciences", "Mathematics",
    "Mechanical and Automotive Engineering", "Media and Communications", "Medicine",
    "Musculoskeletal Ultrasound", "Music", "Nursing", "Occupational Therapy",
    "Physician Associate", "Physiotherapy", "Politics and International Relations",
    "Psychology", "Public Health and Health Promotion", "Social Work", "Sociology",
    "Sport, Health and Exercise Sciences", "Theatre"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "profilePicture") {
      const file = e.target.files[0];
      setFormData((prev) => ({ ...prev, profilePicture: file }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};

    // Basic validation
    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
    if (formData.phone && !/^[0-9]{11}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid 11-digit UK phone number";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      console.log("Profile Updated:", formData);
      alert("Profile updated successfully!");
    }
  };

  return (
    <div className="sign-in-container">
      {/* <header className="navbar">
        <a className="logo" onClick={() => navigate('/')}>TutorBridge</a>
      </header> */}

      <div className="main-content">
        <div className="card-container">
          <h2 className="form-title">Edit Profile</h2>
          
          <div className="profile-picture-section">
            <label htmlFor="profilePicture" className="profile-picture-label">
              <img
                src={
                  formData.profilePicture
                    ? URL.createObjectURL(formData.profilePicture)
                    : "https://via.placeholder.com/150"
                }
                alt="Profile"
                className="profile-picture"
              />
            </label>
            <input
              type="file"
              id="profilePicture"
              name="profilePicture"
              onChange={handleChange}
              accept="image/*"
              style={{ display: "none" }}
            />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="text"
                name="firstName"
                className="input-field"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First Name"
                required
              />
              {errors.firstName && <p className="error">{errors.firstName}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="lastName"
                className="input-field"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last Name"
                required
              />
              {errors.lastName && <p className="error">{errors.lastName}</p>}
            </div>

            <div className="input-group">
              <input
                type="tel"
                name="phone"
                className="input-field"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone Number (UK)"
                pattern="[0-9]{11}"
              />
              {errors.phone && <p className="error">{errors.phone}</p>}
            </div>

            <div className="input-group">
              <select
                name="degreeProgram"
                className="input-field"
                value={formData.degreeProgram}
                onChange={handleChange}
                required
              >
                <option value="" disabled>Select your degree</option>
                {degreeOptions.map((degree, index) => (
                  <option key={index} value={degree}>
                    {degree}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <select
                name="yearOfStudy"
                className="input-field"
                value={formData.yearOfStudy}
                onChange={handleChange}
                required
              >
                <option value="" disabled>Select your year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>

            <div className="input-group">
              <textarea
                name="bio"
                className="input-field"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself"
                maxLength="250"
              />
            </div>

            <button type="submit" className="submit-button">
              Update Profile
            </button>
          </form>
        </div>
      </div>

      {/* <footer className="footer">
        <p>&copy; {new Date().getFullYear()} TutorBridge. All rights reserved.</p>
      </footer> */}
    </div>
  );
};

export default Profile;