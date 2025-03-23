package com.example.studentprogresstracker.model;

import jakarta.persistence.*;

@Entity
@Table(name = "module_goals_needs")
public class ModuleGoalsNeeds {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "module_id")
    private Long moduleId;

    @Column(name = "goals_needs_id")
    private Long goalsNeedsId;

    @ManyToOne
    @JoinColumn(name = "module_id", insertable = false, updatable = false)
    private Module module;

    @ManyToOne
    @JoinColumn(name = "goals_needs_id", insertable = false, updatable = false)
    private GoalNeed goalNeed;

    // Default constructor
    public ModuleGoalsNeeds() {
    }

    // Parameterized constructor
    public ModuleGoalsNeeds(Long moduleId, Long goalsNeedsId) {
        this.moduleId = moduleId;
        this.goalsNeedsId = goalsNeedsId;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getModuleId() {
        return moduleId;
    }

    public void setModuleId(Long moduleId) {
        this.moduleId = moduleId;
    }

    public Long getGoalsNeedsId() {
        return goalsNeedsId;
    }

    public void setGoalsNeedsId(Long goalsNeedsId) {
        this.goalsNeedsId = goalsNeedsId;
    }

    public Module getModule() {
        return module;
    }

    public void setModule(Module module) {
        this.module = module;
    }

    public GoalNeed getGoalNeed() {
        return goalNeed;
    }

    public void setGoalNeed(GoalNeed goalNeed) {
        this.goalNeed = goalNeed;
    }

    @Override
    public String toString() {
        return "ModuleGoalsNeeds{" +
                "id=" + id +
                ", moduleId=" + moduleId +
                ", goalsNeedsId=" + goalsNeedsId +
                '}';
    }
}