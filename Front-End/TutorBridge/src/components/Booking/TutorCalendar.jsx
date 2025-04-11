import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import '/src/components/Booking/Calendar.css';
import axios from 'axios';
import BookingForm from './BookingForm';
import BookedInfo from './BookedInfo';

const TutorCalendar = ({ tutorId, viewMode, studentId, booking }) => {
  const { tutorId: paramTutorId } = useParams(); // Get tutor ID from URL if available
  const finalTutorId = tutorId || paramTutorId; // Use prop first, fallback to URL


  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const paramStudentId = queryParams.get("studentId");
  const finalStudentId = studentId || paramStudentId; 


  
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
          key: `${booking.day}-${booking.time}`,// Keep existing key
          status: booking.status
        }))));
        
        
        
      })
      .catch((error) => {
        console.error("Error fetching tutor or bookings:", error);
      });
  }, [finalTutorId, currentWeekOffset, bookedSlots]); 




  const hours = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM"];
  // const days = ["Mon", "Tue", "Wed", "Thurs", "Fri", "Sat", "Sun"];


 
  
  const handleSlotClick = (dayIndex, hour) => {
    const slotKey = `${days[dayIndex].fullDate}-${hour}`;
    console.log(`Slot clicked: ${slotKey}`);
  
    // Corrected: Finding the booked slot properly
    const bookedSlot = Array.from(bookedSlots).find(booking => booking.key === slotKey);

    if (bookedSlot) {
      console.log("Opening BookedInfo for booked slot:", bookedSlot);
      setSelectedBookedSlot({ day: days[dayIndex].fullDate, hour, id: bookedSlot.id });
      setBookedInfoOpen(true);
      console.log("Selected Booked Slot:", selectedBookedSlot);
      return;
    }
  
    console.log("Opening BookingForm for available slot:", slotKey);
    setSelectedSlot({ day: days[dayIndex].fullDate, hour });
    setOpen(true);
  };
  
  
  
  

  const handleBookingSuccess = (fullDate, hour) => {
    const slotKey = `${fullDate}-${hour}`;
    setBookedSlots((prevSlots) => new Set([...prevSlots, slotKey])); // Update state
  
    // ✅ Force backend refetch to persist data
    axios.get(`http://localhost:8080/api/bookings/${finalTutorId}?weekOffset=${currentWeekOffset}`)
    .then((response) => {
        const fetchedBookings = response.data.bookings;
        const updatedBookedSet = new Set(
          fetchedBookings.map(booking => `${booking.day}-${booking.time}`)
        );
        setBookedSlots(updatedBookedSet);
      })
      .catch(error => console.error("Error fetching updated bookings:", error));
  };
  







  
  return (

    
    <div className="container bg-light pt-4 rounded border mt-4 mb-4 border border-dark p-3" style={{ height: '920px', width: '1000px' }}>
      
      {viewMode === "student" ? (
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
    {tutor ? `Available Slots for ${tutor.firstName} ${tutor.lastName}` : "Loading..."}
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
          const isBooked = !!slot;
          const isOld = slot?.status === "old";          
          return (
                  <div
                    className="calendar-slot fw-bold"
                    key={hourIndex}
               
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSlotClick(dayIndex, hour); 
                    }}
                                    
                    style={{
                      backgroundColor: isOld ? '#003366' : isBooked ? '#ff69b4' : '#bce0fd',
                      color: isOld ? 'white' : 'black',
                      cursor: isBooked ? 'pointer' : 'pointer' 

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

      
      

      
      
    </div>

    
  );
}

export default TutorCalendar;
