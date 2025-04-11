import React from 'react';
import { Modal, Button } from '@mui/material';
import axios from 'axios';

const EmptySlot = ({ open, handleClose, slot, tutorId, onMarkUnavailable }) => {

  const markUnavailable = () => {
    axios.post("http://localhost:8080/api/bookings/unavailable", {
      tutorId,   
      day: slot.day,
      time: slot.hour,
      status: "unavailable", 
      unavailable: true
      
    }).then(() => {
      console.log({ tutorId, day: slot.day, time: slot.hour });
      onMarkUnavailable(slot.day, slot.hour);
      handleClose();
    }).catch((err) => {
      console.error("Error marking unavailable:", err);
    });
  };


  return (
    <Modal open={open} onClose={handleClose}>
      <div className="modal-box text-center">
        <h4>{slot?.hour} on {slot?.day}</h4>
        <Button variant="contained" color="secondary" onClick={markUnavailable}>
          Mark as Not Available
        </Button>
      </div>
    </Modal>
  );
};

export default EmptySlot;
