package com.example.demo.repositories;

import com.example.demo.models.Tutor;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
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

    Optional<Tutor> findByEmail(@NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email);

    boolean existsByEmail(@NotBlank(message = "Email is required") @Email(message = "Invalid email format") @Pattern(
            regexp = "^[a-zA-Z0-9._%+-]+@brunel\\.ac\\.uk$",
            message = "Email must be a valid Brunel University email"
    ) String email);
}
