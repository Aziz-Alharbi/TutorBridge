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

    public Map<String, Object> getRecommendationsForModule(Long moduleId) {
        // Find the module by ID
        Optional<Module> moduleOpt = moduleRepository.findById(moduleId);
        if (moduleOpt.isEmpty()) {
            return Collections.emptyMap();
        }

        Module module = moduleOpt.get();
        // Get recommendations for this module
        List<Recommendation> recommendations = recommendationRepository.findByModule(module);

        // Create result map
        Map<String, Object> result = new HashMap<>();
        result.put("moduleId", moduleId);
        result.put("moduleName", module.getName());

        // Convert recommendations to list of maps
        List<Map<String, Object>> recommendationsList = new ArrayList<>();
        for (Recommendation rec : recommendations) {
            Map<String, Object> recData = new HashMap<>();
            recData.put("id", rec.getId());
            recData.put("type_id", rec.getType().getId());
            recData.put("recommendation", rec.getRecommendation());
            recData.put("action", rec.getAction());
            recommendationsList.add(recData);
        }

        result.put("recommendations", recommendationsList);
        return result;
    }

    public List<Map<String, Object>> getRecommendationsForModules(List<Long> moduleIds) {
        List<Map<String, Object>> results = new ArrayList<>();
        for (Long moduleId : moduleIds) {
            Map<String, Object> moduleRecommendations = getRecommendationsForModule(moduleId);
            if (!moduleRecommendations.isEmpty()) {
                results.add(moduleRecommendations);
            }
        }
        return results;
    }
}