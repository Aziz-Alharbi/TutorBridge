import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import '/src/components/Booking/Calendar.css';
import axios from 'axios';
import BookingForm from './BookingForm';
import BookedInfo from './BookedInfo';
import EmptySlot from './EmptySlot';
import ConfirmationModal from './ConfirmationModal';
import { use } from 'react';



const TutorCalendar = ({ tutorId, viewMode: propViewMode, studentId, booking }) => {
  const { tutorId: paramTutorId } = useParams(); // Get tutor ID from URL if available
  const finalTutorId = tutorId || paramTutorId; // Use prop first, fallback to URL

  const [showEmptySlot, setShowEmptySlot] = useState(false);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const viewModeFromQuery = queryParams.get("viewMode");
  const finalViewMode = propViewMode || viewModeFromQuery;

  const paramStudentId = queryParams.get("studentId");
  const finalStudentId = studentId || paramStudentId; 

  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  
  const [tutor, setTutor] = useState(null);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookedSlots, setBookedSlots] = useState(new Set());
  const [BookedInfoOpen, setBookedInfoOpen] = useState(false);
  const [selectedBookedSlot, setSelectedBookedSlot] = useState(null);

  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const handleCancelBooking = (bookingId) => {
    setBookedSlots((prevSlots) => {
      const updatedSlots = new Set(prevSlots);
      updatedSlots.delete(bookingId);
      return updatedSlots;
    });
  };

  const handleCancelSuccess = (bookingId) => {
    setBookedSlots((prevSlots) => new Set([...prevSlots].filter(slot => slot.id !== bookingId)));
  };
  
  
  const getMonthLabel = () => {
    const today = new Date();
    today.setDate(today.getDate() + currentWeekOffset * 7); // Adjust based on the week offset
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 1)); // Get Monday
    
    return startOfWeek.toLocaleDateString("en-US", { month: "long", year: "numeric" }); // Example: "February 2025"
  };
  const monthLabel = getMonthLabel();

  const generateWeekDays = () => {
    const today = new Date();
    today.setDate(today.getDate() + currentWeekOffset * 7); // Move weeks
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 1)); // Monday start
  
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      weekDays.push({
        label: day.toLocaleDateString("en-US", { weekday: "short", day: "numeric" }), // Example: "Mon 12"
        fullDate: day.toISOString().split("T")[0], // Format: YYYY-MM-DD
      });
    }
    return weekDays;
  };
  const days = generateWeekDays();

  useEffect(() => {
    axios.get(`http://localhost:8080/api/bookings/${finalTutorId}?weekOffset=${currentWeekOffset}`)

      .then((response) => {
        setTutor(response.data.tutor);
        const fetchedBookings = response.data.bookings;
  
        // Fix: Ensure bookings are properly saved in state
        

        setBookedSlots(new Set(fetchedBookings.map(booking => ({
          id: booking.id,
          key: `${booking.day}-${booking.time}`,
          status: booking.status,
          unavailable: booking.unavailable
        }))));
        
        
        
        
      })
      .catch((error) => {
        console.error("Error fetching tutor or bookings:", error);
      });
  }, [finalTutorId, currentWeekOffset]); 




  const hours = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM"];
  // const days = ["Mon", "Tue", "Wed", "Thurs", "Fri", "Sat", "Sun"];


 
  
  const handleSlotClick = (dayIndex, hour) => {
    const slotKey = `${days[dayIndex].fullDate}-${hour}`;
    const slot = Array.from(bookedSlots).find(booking => booking.key === slotKey);

    console.log(`Slot clicked: ${slotKey}`);

    if (slot?.unavailable) return;

    if (slot && slot.status === "proposed") {
    setSelectedBookedSlot({ id: slot.id, day: days[dayIndex].fullDate, hour });
    setShowConfirmationModal(true); // Rename this if needed
    return;
  }
    // If the slot is already booked, open the BookedInfo popup
    if (slot && !slot.unavailable) {      
      setSelectedBookedSlot({ day: days[dayIndex].fullDate, hour, id: slot.id });
      setBookedInfoOpen(true);
      return;
    }
  

    // Set the selected slot first
    const selected = { day: days[dayIndex].fullDate, hour };
    setSelectedSlot(selected);
  

    // Then decide what to show based on who is viewing
    setSelectedSlot({ day: days[dayIndex].fullDate, hour });
    if (finalViewMode === "student") {
      setOpen(true);
    } else {
      setShowEmptySlot(true);
    }

  };
  
  
  
  

  const handleBookingSuccess = (fullDate, hour) => {
    const slotKey = `${fullDate}-${hour}`;
    setBookedSlots(prev => new Set([...prev, {
      id: Date.now(),
      key: slotKey,
      status: "proposed"
    }]));   
    axios.get(`http://localhost:8080/api/bookings/${finalTutorId}?weekOffset=${currentWeekOffset}`)
  .then((response) => {
    const fetchedBookings = response.data.bookings;
    const updatedBookedSet = new Set(
      fetchedBookings.map(booking => ({
        id: booking.id,
        key: `${booking.day}-${booking.time}`,
        status: booking.status,
        unavailable: booking.unavailable
      }))
    );
    setBookedSlots(updatedBookedSet);
  })
      .catch(error => console.error("Error fetching updated bookings:", error));
  };

  
  
  const handleConfirm = (id) => {
    axios.put(`http://localhost:8080/api/bookings/status/${id}?status=confirmed`)
      .then(() => {
        setBookedSlots(prev => new Set([...prev].map(slot => 
          slot.id === id ? { ...slot, status: "confirmed" } : slot
        )));
        setShowConfirmationModal(false);
      });
  };
  
  const handleReject = (id) => {
    axios.delete(`http://localhost:8080/api/bookings/${id}`)
      .then(() => {
        setBookedSlots(prev => new Set([...prev].filter(slot => slot.id !== id)));
        setShowConfirmationModal(false);
      });
  };
  


  const handleMarkUnavailable = (day, hour) => {
    const slotKey = `${day}-${hour}`;
    setBookedSlots(prev => new Set([...prev, {
      key: slotKey,
      status: "unavailable",
      unavailable: true
    }]));
    setShowEmptySlot(false);
  
    // ✅ Refresh from backend
    axios.get(`http://localhost:8080/api/bookings/${finalTutorId}?weekOffset=${currentWeekOffset}`)
      .then((response) => {
        const fetchedBookings = response.data.bookings;
        setBookedSlots(new Set(fetchedBookings.map(booking => ({
          id: booking.id,
          key: `${booking.day}-${booking.time}`,
          status: booking.status,
          unavailable: booking.unavailable
        }))));
      })
      .catch((err) => {
        console.error("Error refreshing bookings:", err);
      });
  };
  

  useEffect(() => {
    console.log("tutorId", finalTutorId);
  }, []);


  
  return (

    
    <div className="container bg-light pt-4 rounded border mt-4 mb-4 border border-dark p-3" style={{ maxheight: '1020px', width: '1000px' }}>
      
      {finalViewMode === "student" ? (
  <div>
    <h3 className="text-center" style={{ marginBottom: '10px' }}>
      {tutor ? `Available Slots for ${tutor.firstName} ${tutor.lastName}` : "Loading..."}
    </h3>

    <button className="btn btn-secondary fw-bold mb-3" onClick={() => navigate('/Home')}>
      Back
    </button>
  </div>
) : (
  <h3 className="text-center" style={{ marginBottom: '10px' }}>
    {tutor ? "" : "Loading..."}
  </h3>
)}
      

        <div className="text-center ">
        <h2 className="fw-bold">{monthLabel}</h2> {/* Month Name at Top */}
        </div>
        <div className="d-flex justify-content-between mb-3">
        <button className="p-3 border rounded"  onClick={() => setCurrentWeekOffset(prev => prev - 1)}>
         Previous Week
        </button>
        <button className="p-3 border rounded"  onClick={() => setCurrentWeekOffset(prev => prev + 1)}>
          Next Week
        </button>
      </div>
      
      
      
      
      <div className="calendar">
        <div className="calendar-header">
        {days.map((day, index) => (
       <div className="calendar-day" key={index}>{day.label}</div> // Shows "Mon 12"
         ))}
       </div>
        <div className="calendar-body">
          {days.map((day, dayIndex) => (
            <div className="calendar-column" key={dayIndex}>
              {hours.map((hour, hourIndex) => {
          const slotKey = `${days[dayIndex].fullDate}-${hour}`;
          const slot = Array.from(bookedSlots).find(b => b.key === slotKey); 
          const isBooked = !!slot&& !slot.unavailable;
          const isOld = slot?.status === "old";
          const isUnavailable = !!slot?.unavailable;          
          return (
                  <div
                    className="calendar-slot fw-bold"
                    key={hourIndex}
               
                    onClick={(e) => {
                      if (isOld) return;
                      e.stopPropagation();
                      handleSlotClick(dayIndex, hour); 
                    }}
                                    
                    style={{
                      backgroundColor: isOld ? '#003366' 
                      : isUnavailable ? 'black' 
                      : slot?.status === 'confirmed' ? 'green' 
                      : isBooked ? '#ff69b4' : '#bce0fd',
                      color: isOld ? 'white' 
                      : 'black',

                     // cursor: isBooked ? 'pointer' : 'pointer' 
                      cursor: isUnavailable ? 'not-allowed' : 'pointer'

                      // cursor: isUnavailable ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {hour}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {selectedSlot && (
        <BookingForm 
          open={open} 
          handleClose={() => setOpen(false)} 
          tutor={tutor} 
          slot={selectedSlot} 
         // studentId={studentId} 
          studentId={finalStudentId}
          onConfirm={handleBookingSuccess}  
        />
      )}

      {BookedInfoOpen && (
        <BookedInfo
          open={BookedInfoOpen}
          handleClose={() => setBookedInfoOpen(false)}
          slot={selectedBookedSlot}
          onCancel={handleCancelBooking}
        />
      )}

      {showEmptySlot && selectedSlot && (
        <EmptySlot
          open={showEmptySlot}
          handleClose={() => setShowEmptySlot(false)}
          slot={selectedSlot}
          tutorId={finalTutorId}
          onMarkUnavailable={handleMarkUnavailable}
        />
      )}

    {showConfirmationModal && selectedBookedSlot && (
      <ConfirmationModal
        open={showConfirmationModal}
        handleClose={() => setShowConfirmationModal(false)}
        slot={selectedBookedSlot}
        onConfirm={handleConfirm}
        onReject={handleReject}
      />
    )}


      
    </div>

    
  );
}

export default TutorCalendar;