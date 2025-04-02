package com.example.demo.models;

import jakarta.persistence.*;

@Entity
@Table(name = "cards")
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cardId;

    @Column(name = "student_id")
    private Long studentId;

    @Column(name = "card_brand", length = 30)
    private String cardBrand;

    @Column(name = "card_number", length = 50)
    private String cardNumber;

    @Column(name = "is_default")
    private Boolean isDefault;

    @Column(name = "id")
    private Long tutorId;

    public Card() {
    }



    public Long getCardId() { return cardId; }

    public void setCardId(Long cardId) { this.cardId = cardId; }

    public Long getStudentId() { return studentId;}

    public void setStudentId(Long studentId) { this.studentId = studentId;   }

    public String getCardBrand() { return cardBrand;}

    public void setCardBrand(String cardBrand) {this.cardBrand = cardBrand; }

    public String getCardNumber() { return cardNumber;}

    public void setCardNumber(String cardNumber) { this.cardNumber = cardNumber; }

    public Boolean getIsDefault() { return isDefault; }

    public void setIsDefault(Boolean isDefault) { this.isDefault = isDefault;}

    public Long getTutorId() { return tutorId; }

    public void setTutorId(Long tutorId) { this.tutorId = tutorId; }
}
