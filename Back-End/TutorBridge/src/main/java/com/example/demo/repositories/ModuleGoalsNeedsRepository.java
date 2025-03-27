package com.example.demo.repositories;

import com.example.demo.models.GoalNeed;
import com.example.demo.models.ModuleGoalsNeeds;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ModuleGoalsNeedsRepository extends JpaRepository<ModuleGoalsNeeds, Long> {
    List<ModuleGoalsNeeds> findByModuleId(Long moduleId);

    @Query("SELECT gn FROM ModuleGoalsNeeds mgn " +
            "JOIN mgn.goalNeed gn " +
            "WHERE mgn.moduleId = :moduleId")
    List<GoalNeed> findGoalsNeedsByModuleId(@Param("moduleId") Long moduleId);
}