package com.example.demo.models;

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



    public String getRecommendation() {
        return recommendation;
    }

    public String getAction() {
        return action;
    }

    public RecommendationType getType() { // Or change return type to String if needed
        return type;
    }




}