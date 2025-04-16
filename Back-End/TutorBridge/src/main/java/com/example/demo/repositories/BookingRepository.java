package com.example.demo.repositories;

import com.example.demo.models.Booking;
import com.example.demo.models.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByTutorId(Long tutorId);

    @Query("SELECT b FROM Booking b WHERE b.status = 'proposed'")
    List<Booking> findApprovedBookings();

    @Query("SELECT DISTINCT s FROM Student s JOIN Booking b ON s.studentId = b.studentId WHERE b.tutorId = :tutorId AND b.status = 'confirmed'")
    List<Student> findStudentsWithConfirmedBookings(@Param("tutorId") Long tutorId);

    List<Booking> findByStudentIdAndStatus(Long studentId, String status);
}