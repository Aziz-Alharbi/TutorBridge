package com.example.demo.repositories;

import com.example.demo.TutorRating.TutorRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TutorRatingRepository extends JpaRepository<TutorRating, Long> {
    List<TutorRating> findByTutorId(Long tutorId);

    List<TutorRating> findByStudentId(Long studentId);

    Optional<TutorRating> findBySessionId(Long sessionId);

    @Query("SELECT AVG(r.rating) FROM TutorRating r WHERE r.tutorId = :tutorId")
    Double calculateAverageRatingForTutor(@Param("tutorId") Long tutorId);

    @Query("SELECT COUNT(r) FROM TutorRating r WHERE r.tutorId = :tutorId")
    Long countRatingsForTutor(@Param("tutorId") Long tutorId);
}