package com.example.demo.repositories;

import com.example.demo.models.GoalNeed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GoalNeedRepository extends JpaRepository<GoalNeed, Long> {
    List<GoalNeed> findByType(String type);
    List<GoalNeed> findByModule(String module);
    List<GoalNeed> findByModuleAndType(String module, String type);
    List<GoalNeed> findByDescriptionContaining(String keyword);
}