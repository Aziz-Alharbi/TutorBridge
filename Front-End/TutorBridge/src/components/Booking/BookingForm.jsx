import '/src/components/Booking/Modal.css';
import { Modal, Button, TextField } from "@mui/material";
import React, { useState } from "react";
import axios from 'axios';

import { useNavigate } from "react-router-dom";

const BookingForm = ({ open, handleClose, tutor, slot, onConfirm, studentId }) => {
  if (!tutor || !slot) return null;

  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [name, setName] = useState("");

  const navigate = useNavigate();


  const handleSubmit = () => {
    const bookingData = {
      tutorId: tutor.id,
      studentId: studentId,  
      time: slot.hour,  
      day: slot.day,  
      status: "proposed",
      
    };
    console.log("Booking data being sent:", bookingData);

    console.log("Sending booking data:", bookingData); // Debugging log
  
    axios.post("http://localhost:8080/api/bookings", bookingData)
    .then(response => {
      console.log("Booking saved:", response.data);
      onConfirm(slot.day, slot.hour); 
      handleClose();
    })
    .
    // catch(error => {
    //   console.error("Error saving booking:", error.response ? error.response.data : error.message);
    // });
    catch(error => {
      const message = error?.response?.data?.error;
      if (message === "Booking limit reached. Please upgrade your subscription.") {
        navigate("/subscriptions");
      } else {
        console.error("Error saving booking:", error.response ? error.response.data : error.message);
      }
    });

  };




  



  return (
    <Modal open={open} onClose={handleClose}>
      <div className="modal-box" style={{ minWidth: '50vw' }}>
        
        {/* Name Input */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
          <h4 style={{ marginRight: '20px' }}>Your Name:</h4>
          <TextField
            fullWidth
            label="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Time Input */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
          <h4 style={{ marginRight: '20px' }}>Time:</h4>
          <TextField
            fullWidth
            label="Time"
            value={slot.hour}
          />
        </div>

        {/* Day Input */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
          <h4 style={{ marginRight: '20px' }}>Day:</h4>
          <TextField
            fullWidth
            label="Day"
            value={slot.day}
          />
        </div>

        {/* Location Input */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
          <h4 style={{ marginRight: '20px' }}>Location:</h4>
          <TextField
            fullWidth
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        {/* Note Input */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
          <h4 style={{ marginRight: '20px' }}>Note:</h4>
          <TextField
            label="Additional Notes"
            multiline
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            size="small"
          />
        </div>

        {/* Buttons */}
        <div className="d-flex justify-content-between" style={{ marginTop: "20px" }}>
          <Button onClick={handleClose} variant="contained" color="secondary">
            Close
          </Button>

          <Button onClick={handleSubmit} variant="contained" color="primary">
            Confirm Booking
          </Button>
        </div>

      </div>
    </Modal>
  );
};

export default BookingForm;
