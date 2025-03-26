package com.example.demo.repositories;

import com.example.demo.models.Module;
import com.example.demo.models.Recommendation;
import com.example.demo.models.RecommendationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {
    List<Recommendation> findByModule(Module module);
    List<Recommendation> findByModuleIn(List<Module> modules);
    Recommendation findByModuleAndType(Module module, RecommendationType type);
}