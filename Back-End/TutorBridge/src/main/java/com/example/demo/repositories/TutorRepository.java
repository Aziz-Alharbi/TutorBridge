package com.example.demo.repositories;

import com.example.demo.models.Tutor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

import java.util.List;

@Repository
public interface TutorRepository extends JpaRepository <Tutor, Long> {

        List<Tutor> findBySpecialityContainingIgnoreCase(String speciality);

        //  Search by first OR last name
        List<Tutor> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(String firstName, String lastName);

        //  Search by first + last name together (if space is detected in the search input)
        List<Tutor> findByFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(String firstName, String lastName);

        //  Filter by speciality first, then search by first OR last name
        List<Tutor> findBySpecialityAndFirstNameContainingIgnoreCaseOrSpecialityAndLastNameContainingIgnoreCase(
                String speciality, String firstName, String speciality2, String lastName);

        //  Filter by speciality first, then search by full name (first + last name together)
        List<Tutor> findBySpecialityAndFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
                String speciality, String firstName, String lastName);
}