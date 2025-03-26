import React from 'react';
import Modal from "./Modal";

// Letter grades array
const allGrades = [
  "A*", "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "E+", "E", "E-", "F"
];

// Mapping letter grades to numeric values for chart display
const letterGradeToNumeric = {
  "A*": 97, "A+": 93, "A": 90, "A-": 87,
  "B+": 83, "B": 80, "B-": 77,
  "C+": 73, "C": 70, "C-": 67,
  "D+": 63, "D": 60, "D-": 57,
  "E+": 53, "E": 50, "E-": 47,
  "F": 40
};

const GradeForm = ({ 
  showGradeModal, 
  setShowGradeModal, 
  selectedStudent, 
  moduleGrades, 
  setModuleGrades, 
  onSubmit,
  selectedModules = [] // Default to empty array if not provided
}) => {
  // Handle grade change in modal
  const handleGradeChange = (module, grade) => {
    setModuleGrades(prev => ({
      ...prev,
      [module]: grade
    }));
  };

  const handleGradeSubmit = () => {
    onSubmit();
  };

  // Use the selected modules if available, otherwise use the default modules
  const modulesToShow = selectedModules && selectedModules.length > 0 
    ? selectedModules 
    : ["Module 1", "Module 2", "Module 3"];

  return (
    <Modal
      show={showGradeModal}
      title={`Add Grades for ${selectedStudent}`}
      onClose={() => setShowGradeModal(false)}
      onSubmit={handleGradeSubmit}
      submitButtonText="Submit Grades"
    >
      <div className="grade-form">
        {modulesToShow.map(module => (
          <div key={module} className="grade-input-row">
            <label htmlFor={`grade-${module}`}>{module}:</label>
            <select
              id={`grade-${module}`}
              value={moduleGrades[module] || ""}
              onChange={(e) => handleGradeChange(module, e.target.value)}
            >
              <option value="">Select Grade</option>
              {allGrades.map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </Modal>
  );
};

export default GradeForm;
export { letterGradeToNumeric };