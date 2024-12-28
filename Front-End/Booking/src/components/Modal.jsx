import React from 'react';
import '/src/components/Modal.css'; // Add styles for the modal

function Modal({ show, onClose, children }) {
  if (!show) return null; // Don't render if `show` is false

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>
        {children}
      </div>
    </div>
  );
}

export default Modal;