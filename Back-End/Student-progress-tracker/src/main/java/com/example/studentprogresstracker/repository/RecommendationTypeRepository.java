package com.example.studentprogresstracker.repository;

import com.example.studentprogresstracker.model.RecommendationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RecommendationTypeRepository extends JpaRepository<RecommendationType, Long> {
    RecommendationType findByTypeName(String typeName);
}