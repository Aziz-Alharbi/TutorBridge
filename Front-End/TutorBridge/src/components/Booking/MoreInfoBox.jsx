import React from "react";
import '/src/components/Booking/Modal.css'
import { Modal, Box, Button } from "@mui/material";


const MoreInfoBox = ({ open, handleClose, student, booking }) => {
  return (
    
    <Modal open={open} onClose={handleClose}>
    
    <div className="modal-box">
    
    <h2 className="modal-title" style = {{marginBottom: '20px'}} >More About The Booking and Student</h2>


      <h5 style = {{marginBottom: '20px'}}> Booking Date: {booking.day} </h5>

      <h5 style = {{marginBottom: '20px'}}> Booking time: {booking.time}</h5>

      <h5 style = {{marginBottom: '20px'}}> Name: {student.firstName} {student.lastName}</h5>

      <h5 style = {{marginBottom: '20px'}}> Course: {student.speciality || "  Computer Science"}</h5>

      <h5 style = {{marginBottom: '20px'}}> Bio: {student.bio || "No bio available"}</h5>

        

        

        <Button onClick={handleClose} className="close-button">Close</Button>

        
      </div>


    </Modal>
  );

  
};

export default MoreInfoBox;