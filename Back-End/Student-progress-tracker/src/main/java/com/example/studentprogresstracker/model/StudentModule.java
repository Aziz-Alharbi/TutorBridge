package com.example.studentprogresstracker.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import com.example.studentprogresstracker.model.Module;

@Entity
@Table(name = "student_modules")
public class StudentModule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @ManyToOne
    @JoinColumn(name = "module_id", nullable = false)
    private Module module;

    private Integer progress = 0;

    @Column(name = "selection_date")
    private LocalDateTime selectionDate = LocalDateTime.now();

    // Constructors
    public StudentModule() {}

    public StudentModule(Long studentId, Module module) {
        this.studentId = studentId;
        this.module = module;
        this.selectionDate = LocalDateTime.now();
        this.progress = 0;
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

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public Module getModule() {
        return module;
    }

    public void setModule(Module module) {
        this.module = module;
    }

    public Integer getProgress() {
        return progress;
    }

    public void setProgress(Integer progress) {
        if (progress >= 0 && progress <= 100) {
            this.progress = progress;
        } else {
            throw new IllegalArgumentException("Progress must be between 0 and 100");
        }
    }

    public LocalDateTime getSelectionDate() {
        return selectionDate;
    }

    public void setSelectionDate(LocalDateTime selectionDate) {
        this.selectionDate = selectionDate;
    }
}