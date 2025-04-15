package com.example.demo.repositories;

import com.example.demo.models.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    @Query("SELECT s FROM Student s JOIN Booking b ON b.studentId = s.id WHERE b.tutorId = :tutorId AND b.status = 'confirmed'")
    List<Student> findStudentsWithConfirmedBookings(@Param("tutorId") Long tutorId);

    // Added methods to fix build errors
    Optional<Student> findByEmail(String email);
    boolean existsByEmail(String email);

    // Add any other existing methods here
}