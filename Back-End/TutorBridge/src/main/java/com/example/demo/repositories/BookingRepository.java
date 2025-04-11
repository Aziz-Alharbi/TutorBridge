package com.example.demo.repositories;

import com.example.demo.models.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByTutorId(Long tutorId);
    List<Booking> findByStudentId(Long studentId);


    @Query("SELECT b FROM Booking b WHERE b.status = 'proposed'")
    List<Booking> findApprovedBookings();

    int countByStudentIdAndStatusIn(Long studentId, List<String> status);


}

