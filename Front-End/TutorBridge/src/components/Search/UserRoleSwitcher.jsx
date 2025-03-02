import { useState } from "react";

const UserRoleSwitcher = ({ onRoleChange }) => {

  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "student");
 

  const handleChange = (e) => {
    const role = e.target.value;
    setUserRole(role);
    localStorage.setItem("userRole", role);
    onRoleChange(role); // Notify parent component
  };

 

  return (
    <select onChange={handleChange} value={userRole}>
      <option value="student">Student</option>
      <option value="tutor">Tutor</option>
    </select>

  );
};

export default UserRoleSwitcher;
