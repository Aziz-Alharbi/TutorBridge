package com.example.studentprogresstracker.repository;

import com.example.studentprogresstracker.model.GoalNeed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoalNeedRepository extends JpaRepository<GoalNeed, Long> {
    List<GoalNeed> findByType(String type);
    List<GoalNeed> findByDescriptionContaining(String keyword);
}