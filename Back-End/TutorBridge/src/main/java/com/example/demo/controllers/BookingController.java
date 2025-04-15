package com.example.demo.controllers;

import com.example.demo.models.Booking;
import com.example.demo.models.Tutor;
import com.example.demo.repositories.BookingRepository;
import com.example.demo.services.BookingService;
import com.example.demo.repositories.TutorRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")  // Allow frontend to access this API
public class BookingController {
    private final BookingService bookingService;
    private final TutorRepository tutorRepository;
    private final BookingRepository bookingRepository; // Declare BookingRepository


    public BookingController(BookingService bookingService, TutorRepository tutorRepository, BookingRepository bookingRepository) {
        this.bookingService = bookingService;
        this.tutorRepository = tutorRepository;
        this.bookingRepository = bookingRepository;
    }


    @PostMapping
    public Booking createBooking(@RequestBody Booking booking) {
        return bookingService.saveBooking(booking);
    }

    @DeleteMapping("/{bookingId}")
    public ResponseEntity<?> deleteBooking(@PathVariable Long bookingId) {
        bookingService.deleteBooking(bookingId);
        return ResponseEntity.ok("Booking deleted successfully");
    }


    @GetMapping("/{tutorId}")
    public ResponseEntity<Map<String, Object>> getBookings(@PathVariable Long tutorId) {
        List<Booking> bookings = bookingService.getBookingsByTutor(tutorId);
        Tutor tutor = tutorRepository.findById(tutorId).orElse(null);

        Map<String, Object> response = new HashMap<>();
        response.put("tutor", tutor);
        response.put("bookings", bookings);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/current")
    public List<Booking> getCurrentBookings() {
        return bookingRepository.findApprovedBookings();
    }

    @GetMapping("/student/{studentId}/confirmed")
    public ResponseEntity<List<Booking>> getConfirmedBookingsForStudent(@PathVariable Long studentId) {
        List<Booking> confirmedBookings = bookingService.getConfirmedBookingsByStudent(studentId);
        return ResponseEntity.ok(confirmedBookings);
    }

    @PutMapping("/status/{bookingId}")
    public ResponseEntity<?> updateBookingStatus(
            @PathVariable Long bookingId,
            @RequestParam String status) {
        try {
            Booking updatedBooking = bookingService.updateBookingStatus(bookingId, status);
            return ResponseEntity.ok(updatedBooking);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }



}