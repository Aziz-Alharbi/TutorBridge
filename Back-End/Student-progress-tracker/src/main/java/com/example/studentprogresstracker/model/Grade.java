// in model package
package com.example.studentprogresstracker.model;

import jakarta.persistence.*;
import java.time.ZonedDateTime;

@Entity
@Table(name = "grades", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"student_id", "module_id"})
})
public class Grade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "module_id", nullable = false)
    private Long moduleId;

    @Column(name = "letter_grade", nullable = false, length = 3)
    private String letterGrade;

    @Column(name = "is_passing", nullable = false)
    private Boolean isPassing;

    @Column(name = "created_at", nullable = false)
    private ZonedDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private ZonedDateTime updatedAt;

    // Constructors
    public Grade() {
        this.createdAt = ZonedDateTime.now();
        this.updatedAt = ZonedDateTime.now();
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

    public Long getModuleId() {
        return moduleId;
    }

    public void setModuleId(Long moduleId) {
        this.moduleId = moduleId;
    }

    public String getLetterGrade() {
        return letterGrade;
    }

    public void setLetterGrade(String letterGrade) {
        this.letterGrade = letterGrade;
        // Automatically determine if grade is passing (D- or above)
        this.isPassing = isPassingGrade(letterGrade);
    }

    public Boolean getIsPassing() {
        return isPassing;
    }

    public void setIsPassing(Boolean isPassing) {
        this.isPassing = isPassing;
    }

    public ZonedDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(ZonedDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public ZonedDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(ZonedDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // Helper method to determine if a grade is passing
    private boolean isPassingGrade(String grade) {
        // Grades D- and above are passing
        return switch (grade) {
            case "A*", "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-" -> true;
            default -> false;
        };
    }
}