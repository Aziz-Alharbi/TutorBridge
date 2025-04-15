package com.example.demo.controllers;

<<<<<<< HEAD
import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.demo.services.StudentService;
import com.example.demo.services.TutorService;
import com.example.demo.models.Student;
import com.example.demo.models.Tutor;
import com.example.demo.models.StudentModule;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {
    private final StudentService studentService;
    private final TutorService tutorService;

    public StudentController(StudentService studentService, TutorService tutorService) {
        this.studentService = studentService;
        this.tutorService = tutorService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        Optional<Student> student = studentService.findStudentById(id);
        return student.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @GetMapping("/{studentId}/tutors-with-confirmed-bookings")
    public ResponseEntity<List<Tutor>> getTutorsWithConfirmedBookings(@PathVariable Long studentId) {
        List<Tutor> tutors = tutorService.getTutorsWithConfirmedBookings(studentId);
        return ResponseEntity.ok(tutors);
    }

    // Endpoint to get modules for a student
    @GetMapping("/{studentId}/modules")
    public ResponseEntity<List<StudentModule>> getStudentModules(@PathVariable Long studentId) {
        List<StudentModule> modules = studentService.getStudentModules(studentId);
        return ResponseEntity.ok(modules);
    }

    // Endpoint to add a module to a student
    @PostMapping("/{studentId}/modules")
    public ResponseEntity<StudentModule> addModuleToStudent(
            @PathVariable Long studentId,
            @RequestBody StudentModule studentModule) {

        StudentModule savedModule = studentService.addModuleToStudent(studentId, studentModule);
        return ResponseEntity.ok(savedModule);
    }

    // Endpoint to delete a module from a student
    @DeleteMapping("/{studentId}/modules/{moduleId}")
    public ResponseEntity<Void> deleteStudentModule(
            @PathVariable Long studentId,
            @PathVariable Long moduleId) {

        studentService.deleteStudentModule(studentId, moduleId);
        return ResponseEntity.ok().build();
    }

    // Modified endpoint to avoid conflict with StudentGoalNeedController
    @GetMapping("/{studentId}/student-goals-needs")
    public ResponseEntity<?> getStudentGoalsNeeds(@PathVariable Long studentId) {
        try {
            return ResponseEntity.ok(studentService.getStudentGoalsNeeds(studentId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
=======
import com.example.demo.models.Student;
<<<<<<< HEAD
import com.example.demo.repositories.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return studentRepository.findById(id).orElse(null);
=======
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


        Map<String, Object> response = Map.of(
                "firstName", student.getFirstName(),
                "lastName", student.getLastName(),
                "degreeProgram", student.getDegreeProgram(),
                "yearOfStudy", student.getYearOfStudy(),
                "bio", student.getBio(),
                "profilePicture", student.getProfilePicture() != null ? student.getProfilePicture() : ""
        );

        return ResponseEntity.ok(response);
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
>>>>>>> 1e679d69fa77b06c4496abb6d598d85832b82025
    }
}
>>>>>>> b336f607ca5f7ddb2ab9c52de0a7a1ddf5e3b15d
