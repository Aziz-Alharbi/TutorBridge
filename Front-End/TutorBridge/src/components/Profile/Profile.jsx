import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Profile = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    degreeProgram: "",
    yearOfStudy: "",
    speciality: "",
    bio: "",
    profilePicture: "",
  });

  const [preview, setPreview] = useState(null);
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

  const yearOptions = ["1", "2", "3", "4", "Masters", "PhD"];

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/tutors/profile", { withCredentials: true })
      .then((res) => {
        const data = res.data;
        setFormData({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          degreeProgram: data.degreeProgram || "",
          yearOfStudy: data.yearOfStudy || "",
          speciality: data.speciality || "",
          bio: data.bio || "",
          profilePicture: data.profilePicture || "",
        });
        setPreview(data.profilePicture || null);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading profile:", err);
        alert("Failed to load profile. Make sure you're logged in as a tutor.");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === "yearOfStudy") {
      if (value === "Masters") newValue = "5";
      else if (value === "PhD") newValue = "6";
    }

    setFormData((prev) => ({ ...prev, [name]: newValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, profilePicture: reader.result }));
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    axios
      .put("http://localhost:8080/api/tutors/profile", formData, { withCredentials: true })
      .then(() => {
        if (formData.profilePicture) {
          return axios.put(
            "http://localhost:8080/api/tutors/profile/picture",
            { profilePicture: formData.profilePicture },
            { withCredentials: true }
          );
        }
      })
      .then(() => {
        alert("Profile updated successfully!");
      })
      .catch((err) => {
        console.error("Update error:", err);
        alert("Failed to update profile.");
      });
  };

  if (loading) return <p className="text-center mt-5">Loading profile...</p>;

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card p-4 shadow-sm rounded-3">
            <h2 className="text-center mb-4">Edit Tutor Profile</h2>

            {preview && (
              <div className="mb-3 text-center">
                <img src={preview} alt="Preview" className="rounded-circle" width="100" height="100" />
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <input type="file" accept="image/*" onChange={handlePictureChange} className="form-control" />
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  name="firstName"
                  className="form-control"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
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
                    <option key={index} value={degree}>{degree}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <select
                  name="yearOfStudy"
                  className="form-select"
                  value={
                    formData.yearOfStudy === "5" ? "Masters"
                    : formData.yearOfStudy === "6" ? "PhD"
                    : formData.yearOfStudy
                  }
                  onChange={handleChange}
                >
                  <option value="">Select Year</option>
                  {yearOptions.map((year, index) => (
                    <option key={index} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  name="speciality"
                  className="form-control"
                  placeholder="Speciality"
                  value={formData.speciality}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <textarea
                  name="bio"
                  className="form-control"
                  placeholder="Bio (max 250 characters)"
                  value={formData.bio}
                  onChange={handleChange}
                  maxLength="250"
                  rows="3"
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

export default Profile;
