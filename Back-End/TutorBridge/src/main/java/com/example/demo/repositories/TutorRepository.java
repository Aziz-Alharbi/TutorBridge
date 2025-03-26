package com.example.demo.repositories;

import com.example.demo.models.Tutor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

import java.util.List;

@Repository
public interface TutorRepository extends JpaRepository <Tutor, Long> {
        List<Tutor> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(String firstName, String lastName);
        List<Tutor> findBySpecialityContainingIgnoreCase(String speciality);
        List<Tutor> findByFirstNameContainingIgnoreCaseAndSpecialityContainingIgnoreCaseOrLastNameContainingIgnoreCaseAndSpecialityContainingIgnoreCase(
                String firstName, String speciality, String lastName, String speciality2);

}
