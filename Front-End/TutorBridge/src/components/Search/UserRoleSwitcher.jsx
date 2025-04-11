import { useState, useEffect } from "react";

const UserRoleSwitcher = ({ onRoleChange, onIdChange }) => {
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "");
  const [selectedId, setSelectedId] = useState("");

  const handleRoleChange = (e) => {
    const role = e.target.value;
    setUserRole(role);
    localStorage.setItem("userRole", role);
    onRoleChange(role);
    setSelectedId(""); // Reset ID when role changes
  };

  const handleIdChange = (e) => {
    const id = e.target.value;
    setSelectedId(id);
    onIdChange(id); // ✅ Pass ID to parent
  };

  return (
    <div>
      <select onChange={handleRoleChange} value={userRole}>
        <option value="" disabled>Select Role</option>
        <option value="student">Student</option>
        <option value="tutor">Tutor</option>
      </select>

      {userRole && (
        <select onChange={handleIdChange} value={selectedId}>
          <option value="" disabled>Select ID</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </select>
      )}
    </div>
  );
};

export default UserRoleSwitcher;