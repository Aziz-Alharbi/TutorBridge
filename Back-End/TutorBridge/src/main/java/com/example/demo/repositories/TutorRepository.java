package com.example.demo.repositories;

import com.example.demo.models.Tutor;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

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

        Optional<Tutor> findByEmail(@NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email);

        boolean existsByEmail(@NotBlank(message = "Email is required") @Email(message = "Invalid email format") @Pattern(
                regexp = "^[a-zA-Z0-9._%+-]+@brunel\\.ac\\.uk$",
                message = "Email must be a valid Brunel University email"
        ) String email);

        @Query("SELECT t FROM Tutor t JOIN Booking b ON b.tutorId = t.id WHERE b.studentId = :studentId AND b.status = 'confirmed'")
        List<Tutor> findTutorsWithConfirmedBookings(@Param("studentId") Long studentId);
}