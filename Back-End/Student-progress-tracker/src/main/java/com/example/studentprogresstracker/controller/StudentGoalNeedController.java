package com.example.studentprogresstracker.controller;

import com.example.studentprogresstracker.model.StudentGoalNeed;
import com.example.studentprogresstracker.service.StudentGoalNeedService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/students/{studentId}/goals-needs")
@CrossOrigin(origins = "*")
public class StudentGoalNeedController {

    private final StudentGoalNeedService studentGoalNeedService;

    @Autowired
    public StudentGoalNeedController(StudentGoalNeedService studentGoalNeedService) {
        this.studentGoalNeedService = studentGoalNeedService;
    }

    @GetMapping
    public ResponseEntity<List<StudentGoalNeed>> getStudentGoalsNeeds(@PathVariable Long studentId) {
        List<StudentGoalNeed> studentGoalsNeeds = studentGoalNeedService.getStudentGoalsNeeds(studentId);
        return ResponseEntity.ok(studentGoalsNeeds);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentGoalNeed> getStudentGoalNeedById(@PathVariable Long studentId,
                                                                  @PathVariable Long id) {
        Optional<StudentGoalNeed> studentGoalNeed = studentGoalNeedService.getStudentGoalNeedById(id);

        if (studentGoalNeed.isPresent() && studentGoalNeed.get().getStudentId().equals(studentId)) {
            return ResponseEntity.ok(studentGoalNeed.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<StudentGoalNeed> addStudentGoalNeed(@PathVariable Long studentId,
                                                              @RequestBody Map<String, Object> request) {
        Long goalNeedId = Long.valueOf(request.get("goalNeedId").toString());
        String customComment = request.containsKey("customComment") ?
                request.get("customComment").toString() : "";

        try {
            StudentGoalNeed savedStudentGoalNeed =
                    studentGoalNeedService.addStudentGoalNeed(studentId, goalNeedId, customComment);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedStudentGoalNeed);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentGoalNeed> updateStudentGoalNeed(@PathVariable Long studentId,
                                                                 @PathVariable Long id,
                                                                 @RequestBody StudentGoalNeed studentGoalNeed) {
        Optional<StudentGoalNeed> existingStudentGoalNeed = studentGoalNeedService.getStudentGoalNeedById(id);

        if (existingStudentGoalNeed.isPresent() &&
                existingStudentGoalNeed.get().getStudentId().equals(studentId)) {

            studentGoalNeed.setId(id);
            studentGoalNeed.setStudentId(studentId);

            StudentGoalNeed updatedStudentGoalNeed = studentGoalNeedService.saveStudentGoalNeed(studentGoalNeed);
            return ResponseEntity.ok(updatedStudentGoalNeed);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudentGoalNeed(@PathVariable Long studentId,
                                                      @PathVariable Long id) {
        Optional<StudentGoalNeed> existingStudentGoalNeed = studentGoalNeedService.getStudentGoalNeedById(id);

        if (existingStudentGoalNeed.isPresent() &&
                existingStudentGoalNeed.get().getStudentId().equals(studentId)) {

            studentGoalNeedService.deleteStudentGoalNeed(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteAllStudentGoalsNeeds(@PathVariable Long studentId) {
        studentGoalNeedService.deleteAllStudentGoalsNeeds(studentId);
        return ResponseEntity.noContent().build();
    }
}