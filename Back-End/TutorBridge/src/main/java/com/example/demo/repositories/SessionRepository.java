package com.example.demo.repositories;

import com.example.demo.Session.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {
    List<Session> findByStudentId(Long studentId);

    List<Session> findByTutorId(Long tutorId);

    @Query("SELECT s FROM Session s WHERE s.studentId = :studentId AND s.status = 'completed'")
    List<Session> findCompletedSessionsByStudentId(@Param("studentId") Long studentId);

    @Query("SELECT s FROM Session s WHERE s.tutorId = :tutorId AND s.status = 'completed'")
    List<Session> findCompletedSessionsByTutorId(@Param("tutorId") Long tutorId);

    @Query("SELECT s FROM Session s WHERE s.id = :sessionId AND s.status = 'completed'")
    Session findCompletedSessionById(@Param("sessionId") Long sessionId);
}