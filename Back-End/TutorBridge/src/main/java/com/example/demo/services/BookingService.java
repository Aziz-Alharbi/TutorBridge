package com.example.demo.services;

import com.example.demo.models.Booking;
import com.example.demo.models.Student;
import com.example.demo.repositories.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private final BookingRepository bookingRepository;

    public BookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }


    public void deleteBooking(Long bookingId) {
        bookingRepository.deleteById(bookingId);
    }




    public List<Booking> getBookingsByTutor(Long tutorId) {
        return bookingRepository.findByTutorId(tutorId);
    }


    public Booking saveBooking(Booking booking) {
        if (booking.getTutorId() == null || booking.getStudentId() == null || booking.getTime() == null || booking.getDay() == null) {
            throw new IllegalArgumentException("Missing required fields in booking request");
        }
        return bookingRepository.save(booking);
    }

    public Booking updateBookingStatus(Long bookingId, String status) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with id: " + bookingId));

        booking.setStatus(status);
        return bookingRepository.save(booking);
    }

    public List<Student> getStudentsWithConfirmedBookings(Long tutorId) {
        return bookingRepository.findStudentsWithConfirmedBookings(tutorId);
    }

    public List<Booking> getConfirmedBookingsByStudent(Long studentId) {
        return bookingRepository.findByStudentIdAndStatus(studentId, "confirmed");
    }
}