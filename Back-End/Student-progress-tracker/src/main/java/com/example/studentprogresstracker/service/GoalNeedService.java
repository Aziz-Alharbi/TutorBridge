package com.example.studentprogresstracker.service;

import com.example.studentprogresstracker.model.GoalNeed;
import com.example.studentprogresstracker.repository.GoalNeedRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GoalNeedService {

    private final GoalNeedRepository goalNeedRepository;

    @Autowired
    public GoalNeedService(GoalNeedRepository goalNeedRepository) {
        this.goalNeedRepository = goalNeedRepository;
    }

    public List<GoalNeed> getAllGoalsNeeds() {
        return goalNeedRepository.findAll();
    }

    public List<GoalNeed> getGoalsByType(String type) {
        return goalNeedRepository.findByType(type);
    }

    public Optional<GoalNeed> getGoalNeedById(Long id) {
        return goalNeedRepository.findById(id);
    }

    public GoalNeed saveGoalNeed(GoalNeed goalNeed) {
        return goalNeedRepository.save(goalNeed);
    }

    public void deleteGoalNeed(Long id) {
        goalNeedRepository.deleteById(id);
    }

    public List<GoalNeed> searchGoalsNeeds(String keyword) {
        return goalNeedRepository.findByDescriptionContaining(keyword);
    }
}