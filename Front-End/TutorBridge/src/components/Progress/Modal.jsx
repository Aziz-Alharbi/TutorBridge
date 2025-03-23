import React from 'react';

const Modal = ({ show, title, children, onClose, onSubmit, submitButtonText = 'Submit' }) => {
  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{title}</h2>
        {children}
        <div className="modal-buttons">
          <button onClick={onClose}>Cancel</button>
          <button onClick={onSubmit} className="btn btn-primary">
            {submitButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;