// in service package
package com.example.studentprogresstracker.service;

import com.example.studentprogresstracker.model.Grade;
import com.example.studentprogresstracker.repository.GradeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class GradeService {

    private final GradeRepository gradeRepository;

    @Autowired
    public GradeService(GradeRepository gradeRepository) {
        this.gradeRepository = gradeRepository;
    }

    public List<Grade> getAllGrades() {
        return gradeRepository.findAll();
    }

    public List<Grade> getGradesByStudentId(Long studentId) {
        return gradeRepository.findByStudentId(studentId);
    }

    public List<Grade> getGradesByModuleId(Long moduleId) {
        return gradeRepository.findByModuleId(moduleId);
    }

    public Optional<Grade> getGradeByStudentAndModule(Long studentId, Long moduleId) {
        return gradeRepository.findByStudentIdAndModuleId(studentId, moduleId);
    }

    public Grade saveGrade(Grade grade) {
        grade.setUpdatedAt(ZonedDateTime.now());
        return gradeRepository.save(grade);
    }

    public Grade addOrUpdateGrade(Long studentId, Long moduleId, String letterGrade) {
        Optional<Grade> existingGrade = gradeRepository.findByStudentIdAndModuleId(studentId, moduleId);

        Grade grade;
        if (existingGrade.isPresent()) {
            grade = existingGrade.get();
            grade.setLetterGrade(letterGrade);
            grade.setUpdatedAt(ZonedDateTime.now());
        } else {
            grade = new Grade();
            grade.setStudentId(studentId);
            grade.setModuleId(moduleId);
            grade.setLetterGrade(letterGrade);
        }

        return gradeRepository.save(grade);
    }

    public void deleteGrade(Long id) {
        gradeRepository.deleteById(id);
    }
}