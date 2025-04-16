package com.example.demo.controllers;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.demo.services.TutorService;
import com.example.demo.services.BookingService;
import com.example.demo.models.Tutor;
import com.example.demo.models.Student;

@RequestMapping("/api/tutors")
@RestController
@CrossOrigin(origins = "http://localhost:5173")

public class TutorController {
    private final TutorService tutorService;
    private final BookingService bookingService;

    public TutorController(TutorService tutorService, BookingService bookingService) {
        this.tutorService = tutorService;
        this.bookingService = bookingService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tutor> getTutorById(@PathVariable Long id) {
        Optional<Tutor> tutor = tutorService.findTutorById(id);
        return tutor.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<Tutor> getTutors(@RequestParam(required = false) String search,
                                 @RequestParam(required = false) String subject) {
        if (search != null && !search.isEmpty() && subject != null && !subject.isEmpty()) {
            return tutorService.searchTutorsByNameAndSubject(search, subject);
        }
        if (search != null && !search.isEmpty()) {
            return tutorService.searchTutors(search);
        }
        if (subject != null && !subject.isEmpty()) {
            return tutorService.searchTutorsBySubject(subject);
        }
        return tutorService.getAllTutors();
    }

    @GetMapping("/{tutorId}/students-with-confirmed-bookings")
    public ResponseEntity<List<Map<String, Object>>> getStudentsWithConfirmedBookings(@PathVariable Long tutorId) {
        List<Student> students = bookingService.getStudentsWithConfirmedBookings(tutorId);

        List<Map<String, Object>> studentDetails = students.stream()
                .map(student -> {
                    Map<String, Object> details = new HashMap<>();
                    details.put("id", student.getStudentId());
                    details.put("firstName", student.getFirstName());
                    details.put("lastName", student.getLastName());
                    details.put("email", student.getEmail());
                    return details;
                })
                .toList();

        return ResponseEntity.ok(studentDetails);
    }
}