package com.example.demo.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.models.Subscription;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    List<Subscription> findByStudentId(Long studentId);
    
    @Query("SELECT s FROM Subscription s WHERE s.student.id = :studentId AND s.active = true AND s.startDate = (SELECT MAX(s2.startDate) FROM Subscription s2 WHERE s2.student.id = :studentId AND s2.active = true)")
    Optional<Subscription> findMostRecentActiveSubscription(@Param("studentId") Long studentId);
    
    List<Subscription> findByStudentIdOrderByStartDateDesc(Long studentId);
    
    List<Subscription> findByStudentIdAndActiveTrue(Long studentId);
} 