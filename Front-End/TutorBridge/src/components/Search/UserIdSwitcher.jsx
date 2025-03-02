import { useState } from "react";

const UserIdSwitcher = ({ onIdChange }) => {
  const defaultId = localStorage.getItem("userId") || "1"; // Default ID
  const [userId, setUserId] = useState(defaultId);

  const handleChange = (e) => {
    const id = e.target.value;
    setUserId(id);
    localStorage.setItem("userId", id);
    onIdChange(id);
  };

  return (
    <select onChange={handleChange} value={userId}>
      <option value="1">Student ID 1</option>
      <option value="2">Student ID 2</option>
      <option value="3">Student ID 3</option>
      <option value="101">Tutor ID 101</option>
      <option value="102">Tutor ID 102</option>
    </select>
  );
};

export default UserIdSwitcher;
