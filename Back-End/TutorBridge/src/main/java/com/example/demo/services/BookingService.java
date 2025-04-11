package com.example.demo.services;

import com.example.demo.models.Booking;
import com.example.demo.models.Student;
import com.example.demo.models.Subscription;
import com.example.demo.repositories.BookingRepository;
import com.example.demo.repositories.SubscriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
public class BookingService {

    @Autowired
    private final BookingRepository bookingRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepository;


    public BookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }


    public void deleteBooking(Long bookingId) {
        bookingRepository.deleteById(bookingId);
    }


    public void updateOldBookingsStatus() {
        List<Booking> allBookings = bookingRepository.findAll();
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("h a").withLocale(Locale.ENGLISH);

        for (Booking booking : allBookings) {
            try {
                if (booking.getDay() == null || booking.getTime() == null || booking.getStatus() == null) continue;

                LocalDate bookingDate = LocalDate.parse(booking.getDay());
                LocalTime bookingTime = LocalTime.parse(booking.getTime().toUpperCase(), formatter); // ensure uppercase like "12 PM"

                if (bookingDate.isBefore(today) || (bookingDate.isEqual(today) && bookingTime.isBefore(now))) {
                    if (!"old".equals(booking.getStatus())) {
                        booking.setStatus("old");
                        bookingRepository.save(booking);
                    }
                }
            } catch (Exception e) {
                System.err.println("Failed to parse date/time for booking ID " + booking.getId() + ": " + e.getMessage());
            }
        }
    }



    public List<Booking> getBookingsByTutor(Long tutorId) {
        return bookingRepository.findByTutorId(tutorId)
                .stream()
//                .filter(booking -> !booking.isUnavailable()) // Exclude black/unavailable slots
                .toList();
    }

    public List<Booking> getBookingsByStudentId(Long studentId) {
        return bookingRepository.findByStudentId(studentId);
    }

    public Booking saveBooking(Booking booking) {
        if (booking.getTutorId() == null || booking.getStudentId() == null || booking.getTime() == null || booking.getDay() == null) {
            throw new IllegalArgumentException("Missing required fields in booking request");
        }
        return bookingRepository.save(booking);
    }
    public boolean canBook(Student student) {
        int activeBookings = bookingRepository.countByStudentIdAndStatusIn(
                student.getId(), List.of("proposed", "confirmed")
        );

        Subscription subscription = subscriptionRepository.findActiveByStudent(student.getId());

        int allowed = 3; // default for no subscription
        if (subscription != null) {
            allowed = subscription.getHours(); // or a custom logic based on planName
        }

        return activeBookings < allowed;
    }

}