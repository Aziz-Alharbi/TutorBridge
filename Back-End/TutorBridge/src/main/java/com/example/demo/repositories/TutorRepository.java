package com.example.demo.repositories;

import com.example.demo.models.Tutor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TutorRepository extends JpaRepository <Tutor, Long> {
    // Custom query methods if needed, e.g.:
    // List<Tutor> findByLastName(String lastName);
}
