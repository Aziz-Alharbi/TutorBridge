package com.example.demo.models;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tutors")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Tutor {

<<<<<<< HEAD
    public Tutor() {}

=======
>>>>>>> 1e679d69fa77b06c4496abb6d598d85832b82025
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

<<<<<<< HEAD
    // Computed display fields (not stored in DB)
    @Transient
    public String getFullName() {
        return firstName + " " + lastName;
    }

    @Transient
    public String getAvatar() {
        return ("" + firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
    }

    // Optional explicit getters and setters (Lombok generates these)

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getSpeciality() {
        return speciality;
    }

    public void setSpeciality(String speciality) {
        this.speciality = speciality;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Boolean getVerified() {
        return verified;
    }

    public void setVerified(Boolean verified) {
        this.verified = verified;
    }
=======
    @Column
    private Double rating; // Average tutor rating

    // You need this because Lombok @Data doesn't always work cleanly with some frameworks
    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }
>>>>>>> 1e679d69fa77b06c4496abb6d598d85832b82025
}
