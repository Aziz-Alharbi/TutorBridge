package com.example.demo.models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "cards")
@Data
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = true)
    private String name;

    @Column(name = "card_number", nullable = true)
    private String cardNumber;

    @Column(nullable = true)
    private String expiry;

    @Column(nullable = true)
    private String cvv;

    @Column(name = "is_default")
    @com.fasterxml.jackson.annotation.JsonProperty("isDefault")
    private boolean isDefault = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    @JsonBackReference
    private Student student;

    public Card() {}

    public Card(String name, String cardNumber, String expiry, String cvv, boolean isDefault, Student student) {
        this.name = name;
        this.cardNumber = cardNumber;
        this.expiry = expiry;
        this.cvv = cvv;
        this.isDefault = isDefault;
        this.student = student;
    }
}
