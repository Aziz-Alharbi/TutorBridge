import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '/src/components/Booking/Calendar.css';
import axios from 'axios';
import BookedInfo from './BookedInfo';

function MyCalendar() {
  const { tutorId } = useParams();
  const navigate = useNavigate();
  const [bookedSlots, setBookedSlots] = useState(new Set());
  const [BookedInfoOpen, setBookedInfoOpen] = useState(false);
  const [selectedBookedSlot, setSelectedBookedSlot] = useState(null);
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const getMonthLabel = () => {
    const today = new Date();
    today.setDate(today.getDate() + currentWeekOffset * 7);
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 1));
    return startOfWeek.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };
  const monthLabel = getMonthLabel();

  const generateWeekDays = () => {
    const today = new Date();
    today.setDate(today.getDate() + currentWeekOffset * 7);
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 1));

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      weekDays.push({
        label: day.toLocaleDateString("en-US", { weekday: "short", day: "numeric" }),
        fullDate: day.toISOString().split("T")[0],
      });
    }
    return weekDays;
  };
  const days = generateWeekDays();

  // Fetch bookings from backend
  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/bookings/${tutorId}?weekOffset=${currentWeekOffset}`)
      .then((response) => {
        const fetchedBookings = response.data.bookings;
        setBookedSlots(
          new Set(fetchedBookings.map(booking => ({
            id: booking.id,
            key: `${booking.day}-${booking.time}`,
          })))
        );
      })
      .catch((error) => console.error("Error fetching tutor bookings:", error));
  }, [tutorId, currentWeekOffset]);

  const hours = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM"];

  // Handle clicking a booked slot
  const handleSlotClick = (dayIndex, hour) => {
    const slotKey = `${days[dayIndex].fullDate}-${hour}`;
    const bookedSlot = Array.from(bookedSlots).find(booking => booking.key === slotKey);

    if (bookedSlot) {
      console.log("Opening BookedInfo for booked slot:", bookedSlot);
      setSelectedBookedSlot({ day: days[dayIndex].fullDate, hour, id: bookedSlot.id });
      setBookedInfoOpen(true);
    }
  };

  // Handle canceling a booking
  const handleCancelBooking = (bookingId) => {
    axios
      .delete(`http://localhost:8080/api/bookings/${bookingId}`)
      .then(() => {
        console.log("Booking deleted successfully");
        setBookedSlots((prevSlots) => new Set([...prevSlots].filter(slot => slot.id !== bookingId)));
        setBookedInfoOpen(false);
      })
      .catch((error) => console.error("Error deleting booking:", error));
  };






  return (
    <div className="container bg-light pt-4 rounded border mt-4 mb-4 border border-dark p-3" style={{ height: '880px', width: '1000px' }}>
      <div className="text-center">
        <h2 className="fw-bold">{monthLabel}</h2>
      </div>
      <div className="d-flex justify-content-between mb-3">
        <button className="p-3 border rounded" onClick={() => setCurrentWeekOffset(prev => prev - 1)}>Previous Week</button>
        <button className="p-3 border rounded" onClick={() => setCurrentWeekOffset(prev => prev + 1)}>Next Week</button>
      </div>

      <div className="calendar">
        <div className="calendar-header">
          {days.map((day, index) => (
            <div className="calendar-day" key={index}>{day.label}</div>
          ))}
        </div>
        <div className="calendar-body">
          {days.map((day, dayIndex) => (
            <div className="calendar-column" key={dayIndex}>
              {hours.map((hour, hourIndex) => {
                const slotKey = `${days[dayIndex].fullDate}-${hour}`;
                const isBooked = Array.from(bookedSlots).some(booking => booking.key === slotKey);
                return (
                  <div
                    className="calendar-slot fw-bold"
                    key={hourIndex}
                    onClick={() => isBooked && handleSlotClick(dayIndex, hour)} // Allow clicking only if booked
                    style={{
                      backgroundColor: isBooked ? '#ff69b4' : '#bce0fd',
                      cursor: isBooked ? 'pointer' : 'default',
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

      {BookedInfoOpen && selectedBookedSlot && (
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

export default MyCalendar;
