package com.example.demo.repositories;

import com.example.demo.models.RecommendationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RecommendationTypeRepository extends JpaRepository<RecommendationType, Long> {
    RecommendationType findByTypeName(String typeName);
}