
import { useState, useEffect } from "react";

const UserRoleSwitcher = ({ onRoleChange, onIdChange }) => {
  const [userRole, setUserRole] = useState(""); // No default role
  const [selectedId, setSelectedId] = useState(""); // No default ID
  const ids = ["1", "2", "3"]; // IDs for both roles

  // Handle role selection
  const handleRoleChange = (e) => {
    const role = e.target.value;
    setUserRole(role);
    localStorage.setItem("userRole", role);
    onRoleChange(role);
    setSelectedId(""); // Reset ID when role changes
  };

  // Handle ID selection
  const handleIdChange = (e) => {
    const id = e.target.value;
    setSelectedId(id);
    onIdChange(id);
  };

  return (
    <div>
      {/* Role Dropdown */}
      <select onChange={handleRoleChange} value={userRole}>
        <option value="" disabled>Select Role</option>
        <option value="student">Student</option>
        <option value="tutor">Tutor</option>
      </select>

      {/* ID Dropdown (Disabled if no role is selected) */}
      <select onChange={handleIdChange} value={selectedId} disabled={!userRole}>
        <option value="" disabled>Select ID</option>
        {ids.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
    </div>
  );
};

export default UserRoleSwitcher;
