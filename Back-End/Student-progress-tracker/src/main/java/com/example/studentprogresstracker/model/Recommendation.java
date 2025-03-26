package com.example.studentprogresstracker.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "recommendations")
public class Recommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "module_id", nullable = false)
    private Module module;

    @ManyToOne
    @JoinColumn(name = "type_id", nullable = false)
    private RecommendationType type;

    @Column(nullable = false)
    private String recommendation;

    @Column(nullable = false)
    private String action;
}