package com.example.demo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.models.Tutor;

@Repository
public interface TutorMessageRepository extends JpaRepository<Tutor, Long> {
    // You can add custom query methods here if needed
}
