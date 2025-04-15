package com.example.demo.controllers;
import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.demo.services.TutorService;
import com.example.demo.services.StudentService;
import com.example.demo.models.Tutor;
import com.example.demo.models.Student;

@RequestMapping("/api/tutors")
@RestController
@CrossOrigin(origins = "http://localhost:5173")

public class TutorController {
    private final TutorService tutorService;
    private final StudentService studentService;

    public TutorController(TutorService tutorService, StudentService studentService) {
        this.tutorService = tutorService;
        this.studentService = studentService;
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
    public ResponseEntity<List<Student>> getStudentsWithConfirmedBookings(@PathVariable Long tutorId) {
        List<Student> students = studentService.getStudentsWithConfirmedBookings(tutorId);
        return ResponseEntity.ok(students);
    }
}