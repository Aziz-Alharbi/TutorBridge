package com.example.demo.controllers;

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