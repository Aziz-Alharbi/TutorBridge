import React, { useState, useEffect } from "react";
import axios from "axios";

const StudentProfile = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    degreeProgram: "",
    yearOfStudy: "",
    bio: "",
    profilePicture: "", // new field
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/students/profile", { withCredentials: true })
      .then((res) => {
        setFormData({
          firstName: res.data.firstName || "",
          lastName: res.data.lastName || "",
          degreeProgram: res.data.degreeProgram || "",
          yearOfStudy: res.data.yearOfStudy || "",
          bio: res.data.bio || "",
          profilePicture: res.data.profilePicture || "",
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching student profile:", err);
        alert("Failed to load profile. Make sure you're logged in as a student.");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    axios
      .put("http://localhost:8080/api/students/profile", formData, { withCredentials: true })
      .then(() => {
        alert("Profile updated successfully!");
      })
      .catch((err) => {
        console.error("Error updating profile:", err);
        alert("Failed to update profile.");
      });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Image = reader.result;
      setFormData((prev) => ({ ...prev, profilePicture: base64Image }));

      axios
        .put("http://localhost:8080/api/students/profile/picture", {
          profilePicture: base64Image,
        }, { withCredentials: true })
        .then(() => alert("Profile picture updated!"))
        .catch((err) => {
          console.error("Error uploading profile picture:", err);
          alert("Failed to upload profile picture.");
        });
    };

    reader.readAsDataURL(file);
  };

  if (loading) return <p className="text-center mt-5">Loading...</p>;

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card p-4 shadow-sm rounded-3">
            <h2 className="text-center mb-4">Edit Student Profile</h2>

            <div className="mb-3 text-center">
              {formData.profilePicture ? (
                <img
                  src={formData.profilePicture}
                  alt="Profile"
                  className="img-thumbnail mb-2"
                  style={{ width: "150px", height: "150px", objectFit: "cover" }}
                />
              ) : (
                <div className="mb-2 text-muted">No profile picture</div>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="form-control" />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <input
                  type="text"
                  name="firstName"
                  className="form-control"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
                {errors.firstName && <p className="text-danger">{errors.firstName}</p>}
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  name="lastName"
                  className="form-control"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
                {errors.lastName && <p className="text-danger">{errors.lastName}</p>}
              </div>

              <div className="mb-3">
                <select
                  name="degreeProgram"
                  className="form-select"
                  value={formData.degreeProgram}
                  onChange={handleChange}
                >
                  <option value="">Select your degree</option>
                  {degreeOptions.map((degree, index) => (
                    <option key={index} value={degree}>
                      {degree}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <select
                  name="yearOfStudy"
                  className="form-select"
                  value={formData.yearOfStudy}
                  onChange={handleChange}
                >
                  <option value="">Select Year</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>

              <div className="mb-3">
                <textarea
                  name="bio"
                  className="form-control"
                  placeholder="Tell us about yourself"
                  maxLength="250"
                  rows="3"
                  value={formData.bio}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="btn btn-primary w-100">
                Update Profile
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
