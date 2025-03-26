// in repository package
package com.example.studentprogresstracker.repository;

import com.example.studentprogresstracker.model.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findByStudentId(Long studentId);
    List<Grade> findByModuleId(Long moduleId);
    Optional<Grade> findByStudentIdAndModuleId(Long studentId, Long moduleId);
}