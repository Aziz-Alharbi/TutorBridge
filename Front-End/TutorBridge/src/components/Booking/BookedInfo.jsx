import "/src/components/Booking/Modal.css";
import { Modal, Button } from "@mui/material";
import React from "react";
import axios from "axios";

const BookedInfo = ({ open, handleClose, slot, onCancel }) => {
  if (!slot || !slot.id) return null; // Ensure slot exists and has an ID

  console.log("Rendering BookedInfo Modal:", open, slot); // Debugging

  const handleCancelBooking = () => {
    axios
      .delete(`http://localhost:8080/api/bookings/${slot.id}`) // Use slot.id
      .then(() => {
        console.log("Booking deleted successfully");
        onCancel(slot.id); // Remove from UI
        handleClose();
      })
      .catch((error) => {
        console.error("Error deleting booking:", error.response ? error.response.data : error.message);
      });
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <div className="modal-box" style={{ minWidth: "50vw", padding: "20px", backgroundColor: "#fff" }}>
        <h2>Booked Slot Details</h2>
        <p><strong>Day:</strong> {slot.day}</p>
        <p><strong>Time:</strong> {slot.hour}</p>
        
        <div className="d-flex justify-content-between">
          <Button onClick={handleClose} variant="contained" color="secondary">
            Close
          </Button>

          <Button onClick={handleCancelBooking} variant="contained" color="error">
            Cancel Booking
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default BookedInfo;
