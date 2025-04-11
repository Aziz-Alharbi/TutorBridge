package com.example.demo.models;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tutors")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Tutor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long tutorId;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private java.time.LocalDateTime createdAt = java.time.LocalDateTime.now();

    @Column(length = 100)
    private String degreeProgram;

    @Column
    private Integer yearOfStudy;

    @Column(length = 250)
    private String bio;

    @Column(length = 100)
    private String subject;

    @Column(length = 100)
    private String speciality;

    @Column(columnDefinition = "TEXT")
    private String profilePicture; // Base64 image stored as TEXT

    @Column
    private Double rating; // Average tutor rating

    // You need this because Lombok @Data doesn't always work cleanly with some frameworks
    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }
}
