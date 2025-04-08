import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    subject: "",
    speciality: "",
    bio: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch tutor profile on mount
  useEffect(() => {
    axios.get("http://localhost:8080/api/tutors/profile", { withCredentials: true })
      .then(res => {
        const data = res.data;
        setFormData({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          subject: data.subject || "",
          speciality: data.speciality || "",
          bio: data.bio || "",
        });
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading profile:", err);
        alert("Failed to load profile. Make sure you're logged in as a tutor.");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      axios.put("http://localhost:8080/api/tutors/profile", formData, { withCredentials: true })
        .then(() => {
          alert("Profile updated successfully!");
        })
        .catch(err => {
          console.error("Update error:", err);
          alert("Failed to update profile.");
        });
    }
  };

  if (loading) return <p style={{ textAlign: "center" }}>Loading profile...</p>;

  return (
    <div className="sign-in-container">
      <div className="main-content">
        <div className="card-container">
          <h2 className="form-title">Edit Profile</h2>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="text"
                name="firstName"
                className="input-field"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First Name"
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
              />
              {errors.lastName && <p className="error">{errors.lastName}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="subject"
                className="input-field"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Subject"
              />
            </div>

            <div className="input-group">
              <input
                type="text"
                name="speciality"
                className="input-field"
                value={formData.speciality}
                onChange={handleChange}
                placeholder="Speciality"
              />
            </div>

            <div className="input-group">
              <textarea
                name="bio"
                className="input-field"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Bio"
                maxLength="250"
              />
            </div>

            <button type="submit" className="submit-button">
              Update Profile
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
