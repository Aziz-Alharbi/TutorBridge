package com.example.demo.controllers;

import com.example.demo.services.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class RecommendationController {
    @Autowired
    private RecommendationService recommendationService;

    @GetMapping("/modules/{moduleId}/recommendations")
    public ResponseEntity<Map<String, Object>> getRecommendationsForModule(
            @PathVariable Long moduleId) {
        Map<String, Object> recommendations = recommendationService.getRecommendationsForModule(moduleId);
        if (recommendations.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(recommendations);
    }

    @GetMapping("/modules/recommendations")
    public ResponseEntity<List<Map<String, Object>>> getRecommendationsForModules(
            @RequestParam List<Long> moduleIds) {
        List<Map<String, Object>> recommendations = recommendationService.getRecommendationsForModules(moduleIds);
        return ResponseEntity.ok(recommendations);
    }
}