import React from "react";
import '/src/components/Booking/Modal.css'
import { Modal, Box, Button } from "@mui/material";

const MoreInfoModal = ({ open, handleClose }) => {
  return (
    <Modal open={open} onClose={handleClose}>
    <div className="modal-box">
    <h2 className="modal-title">More About Mohammed</h2>

        <p>Detailed description goes here...</p>

        

        <Button onClick={handleClose} className="close-button">Close</Button>

        
      </div>


    </Modal>
  );

  
};

export default MoreInfoModal;