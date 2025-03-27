package com.example.demo.controllers;

import com.example.demo.models.StudentModule;
import com.example.demo.services.StudentModuleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/students/{studentId}/modules")
@CrossOrigin(origins = "http://localhost:5180", allowCredentials = "true")
public class StudentModuleController {
    private final StudentModuleService studentModuleService;

    @Autowired
    public StudentModuleController(StudentModuleService studentModuleService) {
        this.studentModuleService = studentModuleService;
    }

    @GetMapping
    public List<StudentModule> getStudentModules(@PathVariable Long studentId) {
        return studentModuleService.getStudentModules(studentId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentModule> getStudentModuleById(@PathVariable Long id) {
        Optional<StudentModule> studentModule = studentModuleService.getStudentModuleById(id);
        return studentModule.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public StudentModule saveStudentModule(@RequestBody StudentModule studentModule) {
        return studentModuleService.saveStudentModule(studentModule);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudentModule(@PathVariable Long id) {
        studentModuleService.deleteStudentModule(id);
        return ResponseEntity.noContent().build();
    }
}