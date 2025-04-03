package com.example.demo.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.models.Card;
import com.example.demo.models.Student;

@Repository
public interface CardRepository extends JpaRepository<Card, Long> {
    List<Card> findByStudent(Student student);
    Optional<Card> findByStudentAndIsDefaultTrue(Student student);
    void deleteByStudentAndId(Student student, Long id);
    boolean existsByStudentAndCardNumber(Student student, String cardNumber);

    @Query("SELECT c FROM Card c WHERE c.student.id = :studentId")
    List<Card> findCardsByStudentId(@Param("studentId") Long studentId);
} 