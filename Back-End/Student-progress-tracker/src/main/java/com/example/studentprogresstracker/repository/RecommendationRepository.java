package com.example.studentprogresstracker.repository;

import com.example.studentprogresstracker.model.Module;
import com.example.studentprogresstracker.model.Recommendation;
import com.example.studentprogresstracker.model.RecommendationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {
    List<Recommendation> findByModule(Module module);
    List<Recommendation> findByModuleIn(List<Module> modules);
    Recommendation findByModuleAndType(Module module, RecommendationType type);
}