package com.example.demo.repositories;

import com.example.demo.models.StudentGoalNeed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentGoalNeedRepository extends JpaRepository<StudentGoalNeed, Long> {
    List<StudentGoalNeed> findByStudentId(Long studentId);
    void deleteByStudentId(Long studentId);
    void deleteByStudentIdAndGoalNeedId(Long studentId, Long goalNeedId);
    boolean existsByStudentIdAndGoalNeedId(Long studentId, Long goalNeedId);
}