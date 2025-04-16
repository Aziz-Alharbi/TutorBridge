import '/src/components/Booking/Modal.css';
import { Modal, Button, TextField, Alert } from "@mui/material";
import React, { useState, useEffect } from "react";
import axios from 'axios';
import { useNavigate } from "react-router-dom";

const BookingForm = ({ open, handleClose, tutor, slot, onConfirm, studentId }) => {
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  
  useEffect(() => {
    // Detailed logging to diagnose tutor object
    console.log("BookingForm received tutor:", tutor);
    console.log("BookingForm received tutor.id:", tutor?.id);
    console.log("BookingForm received slot:", slot);
    console.log("BookingForm received studentId:", studentId);
  }, [tutor, slot, studentId]);

  if (!tutor || !slot) return null;

  const handleSubmit = () => {
    setError("");
    
    // Check if we have a valid tutor ID
    const tutorId = tutor.id || tutor.tutorId;
    
    if (!tutorId) {
      setError("Tutor information is missing an ID. Please try again or select a different tutor.");
      console.error("Missing tutor ID. Full tutor object:", tutor);
      return;
    }
    
    const bookingData = {
      tutorId: tutorId, // Use the validated tutor ID
      studentId: studentId,
      time: slot.hour,
      day: slot.day,
      status: "proposed",
      // Include optional fields if needed
      // location: location,
      // note: note
    };
    
    console.log("Booking data being sent:", bookingData);
    
    axios.post("http://localhost:8080/api/bookings", bookingData)
      .then(response => {
        console.log("Booking saved:", response.data);
        onConfirm(slot.day, slot.hour);
        handleClose();
      })
      .catch(error => {
        const message = error?.response?.data?.message || error?.response?.data?.error;
        if (message === "Booking limit reached. Please upgrade your subscription.") {
          navigate("/subscriptions");
        } else {
          setError(message || "Failed to save booking. Please try again.");
          console.error("Error saving booking:", error.response ? error.response.data : error.message);
        }
      });
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <div className="modal-box" style={{ minWidth: '50vw' }}>
        {error && <Alert severity="error" style={{ marginBottom: '15px' }}>{error}</Alert>}
        
        {/* Debug Info */}
        <div style={{ marginBottom: '15px', fontSize: '12px', color: '#666' }}>
          Debug - Tutor ID: {tutor?.id || 'Missing'}, Student ID: {studentId || 'Missing'}
        </div>
        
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
            disabled
          />
        </div>
        
        {/* Day Input */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
          <h4 style={{ marginRight: '20px' }}>Day:</h4>
          <TextField
            fullWidth
            label="Day"
            value={slot.day}
            disabled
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
            fullWidth
            value={note}
            onChange={(e) => setNote(e.target.value)}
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