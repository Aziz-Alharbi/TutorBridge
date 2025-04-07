import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import '/src/components/Booking/Calendar.css';
import axios from 'axios';
import BookingForm from './BookingForm';
import BookedInfo from './BookedInfo';

function StudentCalendar({ studentId: propStudentId }) {
  const { tutorId } = useParams();
  const studentId = propStudentId || localStorage.getItem("userId");

  const [open, setOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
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

  useEffect(() => {
    axios.get(`http://localhost:8080/api/bookings/student/${studentId}`)
      .then((response) => {
        const fetchedBookings = response.data;
        setBookedSlots(new Set(fetchedBookings.map(entry => ({
          id: entry.booking.id,
          key: `${entry.booking.day}-${entry.booking.time}`,
          studentId: entry.booking.studentId,
          status: entry.booking.status,
          unavailable: entry.booking.unavailable
        }))));
      })
      .catch((error) => console.error("Error fetching bookings:", error));
  }, [studentId, currentWeekOffset]);

  const hours = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM"];

  const handleSlotClick = (dayIndex, hour) => {
    const slotKey = `${days[dayIndex].fullDate}-${hour}`;
    const slot = Array.from(bookedSlots).find(b => b.key === slotKey);
    if (slot) {
      if (slot.studentId == studentId) {
        setSelectedBookedSlot({ day: days[dayIndex].fullDate, hour, id: slot.id });
        setBookedInfoOpen(true);
      }
    } else {
      setSelectedSlot({ day: days[dayIndex].fullDate, hour });
      setOpen(true);
    }
  };

  const handleCancelBooking = (bookingId) => {
    axios.delete(`http://localhost:8080/api/bookings/${bookingId}`)
      .then(() => {
        setBookedSlots(prev => new Set([...prev].filter(slot => slot.id !== bookingId)));
        setBookedInfoOpen(false);
      })
      .catch(error => console.error("Error canceling booking:", error));
  };

  // const handleBookingSuccess = (fullDate, hour) => {
  //   const slotKey = `${fullDate}-${hour}`;
  //   setBookedSlots(prev => new Set([...prev, { id: Date.now(), key: slotKey, studentId }]));
  //   setOpen(false);
  // };

  const handleBookingSuccess = (fullDate, hour) => {
    const slotKey = `${fullDate}-${hour}`;
    setBookedSlots(prev => new Set([...prev, {
      id: Date.now(),
      key: slotKey,
      studentId,
      status: "proposed"
    }]));
    setOpen(false);
  };


  return (
    <div className="container bg-light pt-4 rounded border mt-4 mb-4 border border-dark p-3" style={{ height: '920px', width: '1000px' }}>
      <h2 className="text-center fw-bold">{monthLabel}</h2>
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
                const slot = Array.from(bookedSlots).find(b => b.key === slotKey);
                const isBooked = !!slot;
                const isMine = slot?.studentId == studentId;
                const isOld = slot?.status === "old";
                const isUnavailable = slot?.unavailable;

                return (
                  <div
                    className="calendar-slot fw-bold"
                    key={hourIndex}
                    onClick={() => {
                      if (isOld|| isUnavailable) return;
                      handleSlotClick(dayIndex, hour)}}

                    // style={{
                    //  // backgroundColor: isBooked ? (isMine ? '#ff69b4' : '#d3d3d3') : '#bce0fd',
                    //   cursor: 'pointer',
                    //   backgroundColor: isOld ? '#003366' : isBooked ? (isMine ? '#ff69b4' : '#d3d3d3') : '#bce0fd',
                    //   color: isOld ? 'white' : 'black',

                    //   }}


                    style={{
                      backgroundColor: isOld ? '#003366'
                        : isUnavailable ? 'black'
                        : isBooked ? (isMine ? '#ff69b4' : '#d3d3d3')
                        : '#bce0fd',
                      color: isOld || isUnavailable ? 'white' : 'black',
                      cursor: isUnavailable ? 'not-allowed' : 'pointer'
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

      {open && selectedSlot && (
        <BookingForm
          open={open}
          handleClose={() => setOpen(false)}
          tutorId={tutorId}
          slot={selectedSlot}
          studentId={studentId}
          onConfirm={handleBookingSuccess}
        />
      )}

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

export default StudentCalendar;
