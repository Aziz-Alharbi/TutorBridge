package com.example.demo.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_goals_needs")
public class StudentGoalNeed {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id")
    private Long studentId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "goal_need_id")
    private GoalNeed goalNeed;

    @Column(name = "custom_comment")
    private String customComment;

    @Column(name = "selection_date")
    private LocalDateTime selectionDate;

    @Column(name="type")
    private String type;

    // Default constructor
    public StudentGoalNeed() {
    }

    // Parameterized constructor
    public StudentGoalNeed(Long studentId, GoalNeed goalNeed, String customComment , String type) {
        this.studentId = studentId;
        this.goalNeed = goalNeed;
        this.customComment = customComment;
        this.selectionDate = LocalDateTime.now();
        this.type= type;

    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getType() {
        return type;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public GoalNeed getGoalNeed() {
        return goalNeed;
    }

    public void setGoalNeed(GoalNeed goalNeed) {
        this.goalNeed = goalNeed;
    }

    public String getCustomComment() {
        return customComment;
    }

    public void setCustomComment(String customComment) {
        this.customComment = customComment;
    }

    public LocalDateTime getSelectionDate() {
        return selectionDate;
    }

    public void setSelectionDate(LocalDateTime selectionDate) {
        this.selectionDate = selectionDate;
    }

    @Override
    public String toString() {
        return "StudentGoalNeed{" +
                "id=" + id +
                ", studentId=" + studentId +
                ", goalNeed=" + goalNeed +
                ", customComment='" + customComment + '\'' +
                ", selectionDate=" + selectionDate +
                ", type=" + type +
                '}';
    }
}