package com.example.demo.controllers;

import com.example.demo.models.StudentModule;
import com.example.demo.models.Module;
import com.example.demo.services.StudentModuleService;
import com.example.demo.services.ModuleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;
import java.util.Map;

@RestController
@RequestMapping("/api/student-modules")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentModuleController {
    private final StudentModuleService studentModuleService;
    private final ModuleService moduleService;

    @Autowired
    public StudentModuleController(StudentModuleService studentModuleService, ModuleService moduleService) {
        this.studentModuleService = studentModuleService;
        this.moduleService = moduleService;
    }

    @GetMapping("/student/{studentId}")
    public List<StudentModule> getStudentModules(@PathVariable Long studentId) {
        return studentModuleService.getStudentModules(studentId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentModule> getStudentModuleById(@PathVariable Long id) {
        Optional<StudentModule> studentModule = studentModuleService.getStudentModuleById(id);
        return studentModule.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/student/{studentId}/module/{moduleId}/progress")
    public ResponseEntity<?> getStudentModuleProgress(@PathVariable Long studentId, @PathVariable Long moduleId) {
        try {
            Optional<StudentModule> studentModule = studentModuleService.getStudentModuleByStudentAndModuleId(studentId, moduleId);

            if (studentModule.isPresent()) {
                Map<String, Object> response = Map.of(
                        "studentId", studentId,
                        "moduleId", moduleId,
                        "progress", studentModule.get().getProgress()
                );
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/student/{studentId}")
    public ResponseEntity<?> saveStudentModule(@PathVariable Long studentId, @RequestBody Map<String, Object> request) {
        try {
            // Extract module data from request
            Map<String, Object> moduleData = (Map<String, Object>) request.get("module");
            Long moduleId = Long.valueOf(moduleData.get("id").toString());

            // Get the module
            Module module = moduleService.getModuleById(moduleId)
                    .orElseThrow(() -> new IllegalArgumentException("Module not found with id: " + moduleId));

            // Create new student module
            StudentModule studentModule = new StudentModule();
            studentModule.setStudentId(studentId);
            studentModule.setModule(module);
            studentModule.setProgress(0); // Default progress

            // Save and return
            StudentModule savedModule = studentModuleService.saveStudentModule(studentModule);
            return ResponseEntity.ok(savedModule);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudentModule(@PathVariable Long id) {
        studentModuleService.deleteStudentModule(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/student/{studentId}/module/{moduleId}/progress")
    public ResponseEntity<?> updateStudentModuleProgress(
            @PathVariable Long studentId,
            @PathVariable Long moduleId,
            @RequestBody Map<String, Object> request) {
        try {
            // Extract progress value from request
            Integer progress = Integer.valueOf(request.get("progress").toString());

            Optional<StudentModule> existingStudentModule = studentModuleService.getStudentModuleByStudentAndModuleId(studentId, moduleId);

            if (existingStudentModule.isPresent()) {
                StudentModule studentModule = existingStudentModule.get();
                studentModule.setProgress(progress);
                StudentModule savedModule = studentModuleService.saveStudentModule(studentModule);

                Map<String, Object> response = Map.of(
                        "studentId", studentId,
                        "moduleId", moduleId,
                        "progress", savedModule.getProgress()
                );
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}