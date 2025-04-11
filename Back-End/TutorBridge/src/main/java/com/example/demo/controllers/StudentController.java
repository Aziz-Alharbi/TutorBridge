package com.example.demo.controllers;

import com.example.demo.models.Student;
import com.example.demo.services.StudentService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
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
    public ResponseEntity<?> getStudentProfile(HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"student".equals(role) || userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Long studentId = Long.parseLong(userId.toString());
        Optional<Student> studentOpt = studentService.findStudentById(studentId);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Student not found");
        }

        Student student = studentOpt.get();

        // Null-safe response map
        Map<String, Object> response = new HashMap<>();
        response.put("firstName", student.getFirstName());
        response.put("lastName", student.getLastName());
        response.put("degreeProgram", student.getDegreeProgram());
        response.put("yearOfStudy", student.getYearOfStudy());
        response.put("bio", student.getBio());
        response.put("profilePicture", student.getProfilePicture() != null ? student.getProfilePicture() : "");

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<Student> updateCurrentStudentProfile(@RequestBody Student updatedData, HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"student".equals(role) || userId == null) {
            return ResponseEntity.status(401).build();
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
