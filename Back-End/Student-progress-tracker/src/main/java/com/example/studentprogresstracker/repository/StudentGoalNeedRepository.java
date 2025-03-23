package com.example.studentprogresstracker.repository;

import com.example.studentprogresstracker.model.StudentGoalNeed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentGoalNeedRepository extends JpaRepository<StudentGoalNeed, Long> {
    List<StudentGoalNeed> findByStudentId(Long studentId);
    void deleteByStudentId(Long studentId);
    void deleteByStudentIdAndGoalNeedId(Long studentId, Long goalNeedId);
}