package com.example.demo.controllers;

import com.example.demo.dto.UnavailableSlotRequest;
import com.example.demo.models.Booking;
import com.example.demo.models.Student;
import com.example.demo.models.Tutor;
import com.example.demo.repositories.BookingRepository;
import com.example.demo.repositories.StudentRepository;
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
    private StudentRepository studentRepository;

    public BookingController(BookingService bookingService, TutorRepository tutorRepository, BookingRepository bookingRepository, StudentRepository studentRepository) {
        this.bookingService = bookingService;
        this.tutorRepository = tutorRepository;
        this.bookingRepository = bookingRepository;
        this.studentRepository = studentRepository;
    }


//    @PostMapping
//    public Booking createBooking(@RequestBody Booking booking) {
//        return bookingService.saveBooking(booking);
//    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        Student student = studentRepository.findById(booking.getStudentId()).orElse(null);
        if (student == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Student not found"));
        }

        boolean canBook = bookingService.canBook(student);
        if (!canBook) {
            return ResponseEntity.badRequest().body(Map.of("error", "Booking limit reached. Please upgrade your subscription."));
        }

        Booking saved = bookingService.saveBooking(booking);
        return ResponseEntity.ok(saved);
    }









    @DeleteMapping("/{bookingId}")
    public ResponseEntity<?> deleteBooking(@PathVariable Long bookingId) {
        bookingService.deleteBooking(bookingId);
        return ResponseEntity.ok("Booking deleted successfully");
    }


    @GetMapping("/student/{studentId}")
    public List<Map<String, Object>> getBookingsByStudent(@PathVariable Long studentId) {
        bookingService.updateOldBookingsStatus();
        List<Booking> bookings = bookingService.getBookingsByStudentId(studentId);
        return bookings.stream().map(booking -> {
            Map<String, Object> data = new HashMap<>();
            data.put("booking", booking);
            Tutor tutor = tutorRepository.findById(booking.getTutorId()).orElse(null);
            data.put("tutor", tutor);
            return data;
        }).toList();
    }






    @GetMapping("/tutor/{tutorId}")
    public List<Map<String, Object>> getBookingsByTutor(@PathVariable Long tutorId) {
        List<Booking> bookings = bookingService.getBookingsByTutor(tutorId);
        return bookings.stream().map(booking -> {
            Map<String, Object> data = new HashMap<>();
            data.put("booking", booking);
            data.put("unavailable", booking.isUnavailable());
//            Student student = studentRepository.findById(booking.getStudentId()).orElse(null);
//            data.put("student", student);

            Student student = null;
            if (booking.getStudentId() != null) {
                student = studentRepository.findById(booking.getStudentId()).orElse(null);
            }
            data.put("student", student);

            return data;
        }).toList();
    }

    @GetMapping("/{tutorId}")
    public ResponseEntity<Map<String, Object>> getBookings(@PathVariable Long tutorId) {
        bookingService.updateOldBookingsStatus();
        List<Booking> bookings = bookingService.getBookingsByTutor(tutorId);
        Tutor tutor = tutorRepository.findById(tutorId).orElse(null);

        List<Map<String, Object>> mappedBookings = bookings.stream().map(booking -> {
            Map<String, Object> data = new HashMap<>();
            data.put("id", booking.getId());
            data.put("day", booking.getDay());
            data.put("time", booking.getTime());
            data.put("status", booking.getStatus());
            data.put("unavailable", booking.isUnavailable());
            return data;
        }).toList();

        Map<String, Object> response = new HashMap<>();
        response.put("tutor", tutor);
        response.put("bookings", mappedBookings);

        return ResponseEntity.ok(response);
    }


    @PostMapping("/unavailable")
    public Booking markUnavailable(@RequestBody UnavailableSlotRequest request) {
        Booking booking = new Booking();
        booking.setTutorId(request.getTutorId());
        booking.setDay(request.getDay());
        booking.setTime(request.getTime());
        booking.setStatus("unavailable");
        booking.setUnavailable(true);
        return bookingRepository.save(booking);
    }




    @PutMapping("/status/{id}")
    public ResponseEntity<?> updateBookingStatus(@PathVariable Long id, @RequestParam String status) {
        Booking booking = bookingRepository.findById(id).orElse(null);
        if (booking == null) return ResponseEntity.notFound().build();

        booking.setStatus(status); // "confirmed" or "rejected"
        bookingRepository.save(booking);
        return ResponseEntity.ok("Booking updated");
    }

    


}
