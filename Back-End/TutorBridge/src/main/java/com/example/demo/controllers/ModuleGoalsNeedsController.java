package com.example.demo.controllers;

import com.example.demo.models.GoalNeed;
import com.example.demo.models.Module;
import com.example.demo.repositories.ModuleRepository;
import com.example.demo.services.ModuleGoalsNeedsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/module-goals-needs")
@CrossOrigin(origins = "http://localhost:5181", allowCredentials = "true")
public class ModuleGoalsNeedsController {
    private final ModuleGoalsNeedsService moduleGoalsNeedsService;
    private final ModuleRepository moduleRepository;

    @Autowired
    public ModuleGoalsNeedsController(ModuleGoalsNeedsService moduleGoalsNeedsService,
                                      ModuleRepository moduleRepository) {
        this.moduleGoalsNeedsService = moduleGoalsNeedsService;
        this.moduleRepository = moduleRepository;
    }

    @GetMapping("/{moduleId}")
    public ResponseEntity<Map<String, List<GoalNeed>>> getGoalsNeedsByModuleId(@PathVariable Long moduleId) {
        List<GoalNeed> goalsNeeds = moduleGoalsNeedsService.getGoalsNeedsByModuleId(moduleId);

        List<GoalNeed> goals = goalsNeeds.stream()
                .filter(gn -> "goal".equalsIgnoreCase(gn.getType()))
                .collect(Collectors.toList());

        List<GoalNeed> needs = goalsNeeds.stream()
                .filter(gn -> "need".equalsIgnoreCase(gn.getType()))
                .collect(Collectors.toList());

        Map<String, List<GoalNeed>> response = new HashMap<>();
        response.put("goals", goals);
        response.put("needs", needs);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/by-module-name/{moduleName}")
    public ResponseEntity<?> getGoalsNeedsByModuleName(@PathVariable String moduleName) {
        try {
            Module module = moduleRepository.findByName(moduleName);
            if (module == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Could not find module ID for " + moduleName));
            }

            List<GoalNeed> goalsNeeds = moduleGoalsNeedsService.getGoalsNeedsByModuleId(module.getId());

            List<GoalNeed> goals = goalsNeeds.stream()
                    .filter(gn -> "goal".equalsIgnoreCase(gn.getType()))
                    .collect(Collectors.toList());

            List<GoalNeed> needs = goalsNeeds.stream()
                    .filter(gn -> "need".equalsIgnoreCase(gn.getType()))
                    .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("goals", goals);
            response.put("needs", needs);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}