import React from 'react';
import { Modal, Button } from '@mui/material';


const ConfirmationModal = ({ open, handleClose, slot, onConfirm, onReject }) => {
  return (
    <Modal open={open} onClose={handleClose}>
      <div className="modal-box text-center">
        <h4>Booking Request</h4>
        <p>{slot?.hour} on {slot?.day}</p>
        <div className="d-flex justify-content-around mt-3">
          <Button variant="contained" color="success" onClick={() => onConfirm(slot.id)}>
            Confirm
          </Button>
          <Button variant="contained" color="error" onClick={() => onReject(slot.id)}>
            Reject
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
