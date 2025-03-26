package com.example.studentprogresstracker.repository;

import com.example.studentprogresstracker.model.ModuleGoalsNeeds;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModuleGoalsNeedsRepository extends JpaRepository<ModuleGoalsNeeds, Long> {
    List<ModuleGoalsNeeds> findByModuleId(Long moduleId);

    @Query("SELECT mgn FROM ModuleGoalsNeeds mgn JOIN FETCH mgn.goalNeed WHERE mgn.moduleId = :moduleId")
    List<ModuleGoalsNeeds> findByModuleIdWithGoalNeed(@Param("moduleId") Long moduleId);
}