package com.example.demo.controllers;

import com.example.demo.models.Student;
import com.example.demo.services.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/profile")
    public ResponseEntity<Student> getCurrentStudentProfile(HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        System.out.println("🔍 Session role: " + role);
        System.out.println("🔍 Session userId: " + userId);

        if (role == null || !"student".equals(role) || userId == null) {
            System.out.println("❌ Unauthorized: missing or incorrect role/userId");
            return ResponseEntity.status(401).build(); // Not logged in or not a student
        }

        Long studentId = Long.parseLong(userId.toString());
        Optional<Student> student = studentService.findStudentById(studentId);

        return student.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/profile")
    public ResponseEntity<Student> updateCurrentStudentProfile(@RequestBody Student updatedData, HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"student".equals(role) || userId == null) {
            return ResponseEntity.status(401).build(); // Not logged in or not a student
        }

        Long studentId = Long.parseLong(userId.toString());
        Student updatedStudent = studentService.updateStudentProfile(studentId, updatedData);

        if (updatedStudent == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(updatedStudent);
    }

    @PutMapping("/profile/picture")
    public ResponseEntity<?> updateStudentProfilePicture(@RequestBody Map<String, String> payload, HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"student".equals(role) || userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Long studentId = Long.parseLong(userId.toString());
        String profilePicture = payload.get("profilePicture");

        boolean success = studentService.updateProfilePicture(studentId, profilePicture);

        if (!success) {
            return ResponseEntity.status(404).body("Student not found");
        }

        return ResponseEntity.ok("Profile picture updated");
    }
}
