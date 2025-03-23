// in controller package
package com.example.studentprogresstracker.controller;

import com.example.studentprogresstracker.model.Grade;
import com.example.studentprogresstracker.service.GradeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/grades")
public class GradeController {

    private final GradeService gradeService;

    @Autowired
    public GradeController(GradeService gradeService) {
        this.gradeService = gradeService;
    }

    @GetMapping
    public ResponseEntity<List<Grade>> getAllGrades() {
        return ResponseEntity.ok(gradeService.getAllGrades());
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Grade>> getGradesByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(gradeService.getGradesByStudentId(studentId));
    }

    @GetMapping("/module/{moduleId}")
    public ResponseEntity<List<Grade>> getGradesByModule(@PathVariable Long moduleId) {
        return ResponseEntity.ok(gradeService.getGradesByModuleId(moduleId));
    }

    @PostMapping
    public ResponseEntity<Grade> addGrade(@RequestBody Map<String, Object> gradeRequest) {
        Long studentId = Long.valueOf(gradeRequest.get("studentId").toString());
        Long moduleId = Long.valueOf(gradeRequest.get("moduleId").toString());
        String letterGrade = gradeRequest.get("letterGrade").toString();

        Grade grade = gradeService.addOrUpdateGrade(studentId, moduleId, letterGrade);
        return new ResponseEntity<>(grade, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Grade> updateGrade(@PathVariable Long id, @RequestBody Map<String, Object> gradeRequest) {
        String letterGrade = gradeRequest.get("letterGrade").toString();

        return gradeService.getGradeByStudentAndModule(
                        Long.valueOf(gradeRequest.get("studentId").toString()),
                        Long.valueOf(gradeRequest.get("moduleId").toString()))
                .map(existingGrade -> {
                    existingGrade.setLetterGrade(letterGrade);
                    return new ResponseEntity<>(gradeService.saveGrade(existingGrade), HttpStatus.OK);
                })
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGrade(@PathVariable Long id) {
        gradeService.deleteGrade(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}