package com.example.studentprogresstracker.controller;

import com.example.studentprogresstracker.service.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // For development - restrict in production
public class RecommendationController {

    @Autowired
    private RecommendationService recommendationService;

    @GetMapping("/modules/{moduleName}/recommendations")
    public ResponseEntity<Map<String, Object>> getRecommendationsForModule(
            @PathVariable String moduleName) {
        Map<String, Object> recommendations = recommendationService.getRecommendationsForModule(moduleName);
        return ResponseEntity.ok(recommendations);
    }

    @GetMapping("/modules/recommendations")
    public ResponseEntity<List<Map<String, Object>>> getRecommendationsForModules(
            @RequestParam List<String> moduleNames) {
        List<Map<String, Object>> recommendations = recommendationService.getRecommendationsForModules(moduleNames);
        return ResponseEntity.ok(recommendations);
    }
}