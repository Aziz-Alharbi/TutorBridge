package com.example.demo.controllers;

import com.example.demo.models.Student;
import com.example.demo.models.Tutor;
import com.example.demo.repositories.StudentRepository;
import com.example.demo.repositories.TutorRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class userController {

    private final StudentRepository studentRepository;
    private final TutorRepository tutorRepository;

    public userController(StudentRepository studentRepository, TutorRepository tutorRepository) {
        this.studentRepository = studentRepository;
        this.tutorRepository = tutorRepository;
    }

    @GetMapping("/data")
    public ResponseEntity<List<String>> getData(@RequestParam String role) {
        if ("tutor".equalsIgnoreCase(role)) {
            return ResponseEntity.ok(List.of("Your scheduled classes", "Earnings report"));
        } else {
            return ResponseEntity.ok(List.of("Available tutors", "Your booked sessions"));
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(HttpSession session) {
        String role = (String) session.getAttribute("role");
        Long id = (Long) session.getAttribute("id");

        if (role == null || id == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not logged in.");
        }

        if ("student".equals(role)) {
            Optional<Student> student = studentRepository.findById(id);
            return student.<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found"));
        } else if ("tutor".equals(role)) {
            Optional<Tutor> tutor = tutorRepository.findById(id);
            return tutor.<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Tutor not found"));
        }

        return ResponseEntity.badRequest().body("Unknown role.");
    }
}
