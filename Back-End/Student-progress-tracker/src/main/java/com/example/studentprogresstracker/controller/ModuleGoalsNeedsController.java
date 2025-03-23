package com.example.studentprogresstracker.controller;

import com.example.studentprogresstracker.model.GoalNeed;
import com.example.studentprogresstracker.model.ModuleGoalsNeeds;
import com.example.studentprogresstracker.service.ModuleGoalsNeedsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/module-goals-needs")
@CrossOrigin(origins = "*")
public class ModuleGoalsNeedsController {

    private final ModuleGoalsNeedsService moduleGoalsNeedsService;

    @Autowired
    public ModuleGoalsNeedsController(ModuleGoalsNeedsService moduleGoalsNeedsService) {
        this.moduleGoalsNeedsService = moduleGoalsNeedsService;
    }

    @GetMapping("/{moduleId}")
    public ResponseEntity<List<GoalNeed>> getGoalsNeedsByModuleId(@PathVariable Long moduleId) {
        List<GoalNeed> goalsNeeds = moduleGoalsNeedsService.getGoalsNeedsByModuleId(moduleId);
        return ResponseEntity.ok(goalsNeeds);
    }

    @GetMapping("/mapping/{id}")
    public ResponseEntity<ModuleGoalsNeeds> getModuleGoalsNeedsById(@PathVariable Long id) {
        Optional<ModuleGoalsNeeds> moduleGoalsNeeds = moduleGoalsNeedsService.getModuleGoalsNeedsById(id);
        return moduleGoalsNeeds.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<ModuleGoalsNeeds> addModuleGoalsNeeds(@RequestBody Map<String, Object> request) {
        Long moduleId = Long.valueOf(request.get("moduleId").toString());
        Long goalNeedId = Long.valueOf(request.get("goalNeedId").toString());

        try {
            ModuleGoalsNeeds savedModuleGoalsNeeds = moduleGoalsNeedsService.addModuleGoalsNeeds(moduleId, goalNeedId);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedModuleGoalsNeeds);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteModuleGoalsNeeds(@PathVariable Long id) {
        Optional<ModuleGoalsNeeds> existingModuleGoalsNeeds = moduleGoalsNeedsService.getModuleGoalsNeedsById(id);

        if (existingModuleGoalsNeeds.isPresent()) {
            moduleGoalsNeedsService.deleteModuleGoalsNeeds(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/module/{moduleId}")
    public ResponseEntity<Void> deleteAllModuleGoalsNeeds(@PathVariable Long moduleId) {
        moduleGoalsNeedsService.deleteAllModuleGoalsNeeds(moduleId);
        return ResponseEntity.noContent().build();
    }
}