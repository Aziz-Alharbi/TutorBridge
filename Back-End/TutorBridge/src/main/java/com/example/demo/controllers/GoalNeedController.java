package com.example.demo.controllers;

import com.example.demo.models.GoalNeed;
import com.example.demo.services.GoalNeedService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;
import java.util.Map;

@RestController
@RequestMapping("/api/goals-needs")
@CrossOrigin(origins = "http://localhost:5173")
public class GoalNeedController {
    private final GoalNeedService goalNeedService;

    @Autowired
    public GoalNeedController(GoalNeedService goalNeedService) {
        this.goalNeedService = goalNeedService;
    }

    @GetMapping
    public ResponseEntity<List<GoalNeed>> getAllGoalsNeeds() {
        List<GoalNeed> goalsNeeds = goalNeedService.getAllGoalsNeeds();
        return ResponseEntity.ok(goalsNeeds);
    }

    @GetMapping("/{id}")
    public ResponseEntity<GoalNeed> getGoalNeedById(@PathVariable Long id) {
        Optional<GoalNeed> goalNeed = goalNeedService.getGoalNeedById(id);
        return goalNeed.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<GoalNeed>> getGoalsByType(@PathVariable String type) {
        List<GoalNeed> goalsNeeds = goalNeedService.getGoalsByType(type);
        return ResponseEntity.ok(goalsNeeds);
    }

    @GetMapping("/module/{module}")
    public ResponseEntity<List<GoalNeed>> getGoalNeedsByModule(@PathVariable String module) {
        List<GoalNeed> goalsNeeds = goalNeedService.getGoalNeedsByModule(module);
        return ResponseEntity.ok(goalsNeeds);
    }

    @GetMapping("/module/{module}/type/{type}")
    public ResponseEntity<List<GoalNeed>> getGoalNeedsByModuleAndType(
            @PathVariable String module,
            @PathVariable String type
    ) {
        List<GoalNeed> goalsNeeds = goalNeedService.getGoalNeedsByModuleAndType(module, type);
        return ResponseEntity.ok(goalsNeeds);
    }

    @GetMapping("/search")
    public ResponseEntity<List<GoalNeed>> searchGoalsNeeds(@RequestParam String keyword) {
        List<GoalNeed> goalsNeeds = goalNeedService.searchGoalsNeeds(keyword);
        return ResponseEntity.ok(goalsNeeds);
    }

    @PostMapping
    public ResponseEntity<GoalNeed> createGoalNeed(@RequestBody GoalNeed goalNeed) {
        GoalNeed savedGoalNeed = goalNeedService.saveGoalNeed(goalNeed);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedGoalNeed);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GoalNeed> updateGoalNeed(@PathVariable Long id, @RequestBody GoalNeed goalNeed) {
        Optional<GoalNeed> existingGoalNeed = goalNeedService.getGoalNeedById(id);
        if (existingGoalNeed.isPresent()) {
            goalNeed.setId(id);
            GoalNeed updatedGoalNeed = goalNeedService.saveGoalNeed(goalNeed);
            return ResponseEntity.ok(updatedGoalNeed);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoalNeed(@PathVariable Long id) {
        Optional<GoalNeed> existingGoalNeed = goalNeedService.getGoalNeedById(id);
        if (existingGoalNeed.isPresent()) {
            goalNeedService.deleteGoalNeed(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // New endpoint for module-specific goals and needs in the format expected by the frontend
    @GetMapping("/by-module-name/{moduleName}")
    public ResponseEntity<Map<String, Object>> getModuleGoalsNeeds(@PathVariable String moduleName) {
        List<GoalNeed> goals = goalNeedService.getGoalNeedsByModuleAndType(moduleName, "goal");
        List<GoalNeed> needs = goalNeedService.getGoalNeedsByModuleAndType(moduleName, "need");

        Map<String, Object> result = Map.of(
                "goals", goals,
                "needs", needs
        );

        return ResponseEntity.ok(result);
    }
}