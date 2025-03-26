import React from "react";
import '/src/components/Booking/Modal.css'
import { Modal, Box, Button } from "@mui/material";


const MoreInfoModal = ({ open, handleClose, tutor }) => {
  return (
    
    <Modal open={open} onClose={handleClose}>
    <div className="modal-box">
    <h2 className="modal-title" style = {{marginBottom: '20px'}} >More About {tutor.firstName}</h2>


      <h4 style = {{marginBottom: '20px'}}> Name: {tutor.firstName} {tutor.lastName}</h4>

      <h4 style = {{marginBottom: '20px'}}> Speciality: {tutor.speciality}</h4>

      <h4 style = {{marginBottom: '20px'}}> Bio: </h4>

        <p>{tutor.bio || "NO bio available"}</p>

        

        <Button onClick={handleClose} className="close-button">Close</Button>

        
      </div>


    </Modal>
  );

  
};

export default MoreInfoModal;