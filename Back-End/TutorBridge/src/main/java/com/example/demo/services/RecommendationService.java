package com.example.demo.services;

import com.example.demo.models.Module;
import com.example.demo.models.Recommendation;
import com.example.demo.repositories.ModuleRepository;
import com.example.demo.repositories.RecommendationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class RecommendationService {
    @Autowired
    private ModuleRepository moduleRepository;

    @Autowired
    private RecommendationRepository recommendationRepository;

    public Map<String, Object> getRecommendationsForModule(String moduleName) {
        // Find the module by name
        Module module = moduleRepository.findByName(moduleName);
        // If module not found, return empty result
        if (module == null) {
            return Collections.emptyMap();
        }
        // Get recommendations for this module
        List<Recommendation> recommendations = recommendationRepository.findByModule(module);
        // Create result map
        Map<String, Object> result = new HashMap<>();
        result.put("moduleName", moduleName);
        // Group recommendations by type
        Map<String, Object> recommendationsByType = new HashMap<>();
        for (Recommendation rec : recommendations) {
            Map<String, String> recData = new HashMap<>();
            recData.put("recommendation", rec.getRecommendation());
            recData.put("action", rec.getAction());
            recommendationsByType.put(rec.getType().getTypeName(), recData);
        }
        result.put("recommendations", recommendationsByType);
        return result;
    }

    public List<Map<String, Object>> getRecommendationsForModules(List<String> moduleNames) {
        List<Map<String, Object>> results = new ArrayList<>();
        for (String moduleName : moduleNames) {
            Map<String, Object> moduleRecommendations = getRecommendationsForModule(moduleName);
            if (!moduleRecommendations.isEmpty()) {
                results.add(moduleRecommendations);
            }
        }
        return results;
    }
}