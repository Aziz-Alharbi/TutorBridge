import '/src/components/BookingComponents/Calendar.css'



function Calendar() {


    const days = ["Mon", "Tue", "Wed", "Thurs", "Fri", "Sat", "Sun"];
    const slots = Array(11).fill(null); // Represents slots for each day
  
    return (
      <div className="calendar">
        {/* Render Days */}
        <div className="calendar-header">
          {days.map((day) => (
            <div className="calendar-day" key={day}>
              {day}
            </div>
          ))}
        </div>
  
        {/* Render Slots */}
        <div className="calendar-body">
          {days.map((day, dayIndex) => (
            <div className="calendar-column" key={dayIndex}>
              {slots.map((_, slotIndex) => (
                <div
                  className="calendar-slot"
                  key={slotIndex}
                  onClick={() => handleSlotClick(dayIndex, slotIndex)}
                >
                  {/* Placeholder for slot content */}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  
    function handleSlotClick(dayIndex, slotIndex) {
      alert(`Clicked on ${days[dayIndex]}, Slot ${slotIndex + 1}`);
    }
  }
  
  export default Calendar;