package com.example.demo.repositories;

import com.example.demo.models.GoalNeed;
import com.example.demo.models.StudentGoalNeed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface StudentGoalNeedRepository extends JpaRepository<StudentGoalNeed, Long> {
    List<StudentGoalNeed> findByStudentId(Long studentId);

    List<StudentGoalNeed> findByStudentIdAndType(Long studentId, String type);


    @Transactional
    void deleteByStudentId(Long studentId);

    @Transactional
    void deleteByStudentIdAndGoalNeedId(Long studentId, Long goalNeedId);

    boolean existsByStudentIdAndGoalNeedId(Long studentId, Long goalNeedId);
}