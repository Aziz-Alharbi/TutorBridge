package com.example.demo.controllers;

import com.example.demo.Session.Session;
import com.example.demo.dto.SessionResponseDTO;
import com.example.demo.models.Tutor;
import com.example.demo.services.SessionService;
import com.example.demo.services.TutorRatingService;
import com.example.demo.services.TutorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "http://localhost:5173")
public class SessionController {

    private final SessionService sessionService;
    private final TutorService tutorService;
    private final TutorRatingService tutorRatingService;

    @Autowired
    public SessionController(
            SessionService sessionService,
            TutorService tutorService,
            TutorRatingService tutorRatingService) {
        this.sessionService = sessionService;
        this.tutorService = tutorService;
        this.tutorRatingService = tutorRatingService;
    }

    @GetMapping
    public ResponseEntity<List<SessionResponseDTO>> getAllSessions() {
        List<Session> sessions = sessionService.getAllSessions();
        List<SessionResponseDTO> sessionDTOs = sessions.stream()
                .map(session -> {
                    Optional<Tutor> tutor = tutorService.findTutorById(session.getTutorId());
                    boolean isRated = tutorRatingService.hasSessionBeenRated(session.getId());
                    return SessionResponseDTO.fromSession(session, tutor.orElse(null), isRated);
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(sessionDTOs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SessionResponseDTO> getSessionById(@PathVariable Long id) {
        Optional<Session> sessionOpt = sessionService.getSessionById(id);
        if (sessionOpt.isPresent()) {
            Session session = sessionOpt.get();
            Optional<Tutor> tutor = tutorService.findTutorById(session.getTutorId());
            boolean isRated = tutorRatingService.hasSessionBeenRated(session.getId());
            SessionResponseDTO dto = SessionResponseDTO.fromSession(session, tutor.orElse(null), isRated);
            return ResponseEntity.ok(dto);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<SessionResponseDTO>> getSessionsByStudentId(@PathVariable Long studentId) {
        List<Session> sessions = sessionService.getSessionsByStudentId(studentId);
        List<SessionResponseDTO> sessionDTOs = sessions.stream()
                .map(session -> {
                    Optional<Tutor> tutor = tutorService.findTutorById(session.getTutorId());
                    boolean isRated = tutorRatingService.hasSessionBeenRated(session.getId());
                    return SessionResponseDTO.fromSession(session, tutor.orElse(null), isRated);
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(sessionDTOs);
    }

    @GetMapping("/student/{studentId}/completed")
    public ResponseEntity<List<SessionResponseDTO>> getCompletedSessionsByStudentId(@PathVariable Long studentId) {
        List<Session> sessions = sessionService.getCompletedSessionsByStudentId(studentId);
        List<SessionResponseDTO> sessionDTOs = sessions.stream()
                .map(session -> {
                    Optional<Tutor> tutor = tutorService.findTutorById(session.getTutorId());
                    boolean isRated = tutorRatingService.hasSessionBeenRated(session.getId());
                    return SessionResponseDTO.fromSession(session, tutor.orElse(null), isRated);
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(sessionDTOs);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<SessionResponseDTO> updateSessionStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        Session updatedSession = sessionService.updateSessionStatus(id, status);
        if (updatedSession != null) {
            Optional<Tutor> tutor = tutorService.findTutorById(updatedSession.getTutorId());
            boolean isRated = tutorRatingService.hasSessionBeenRated(updatedSession.getId());
            SessionResponseDTO dto = SessionResponseDTO.fromSession(updatedSession, tutor.orElse(null), isRated);
            return ResponseEntity.ok(dto);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable Long id) {
        Optional<Session> sessionOpt = sessionService.getSessionById(id);
        if (sessionOpt.isPresent()) {
            sessionService.deleteSession(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    // Utility endpoint to manually create test session data
    @PostMapping("/test-data")
    public ResponseEntity<?> createTestSessionData() {
        try {
            // Create a few sample completed sessions for testing
            Map<String, Object> result = new HashMap<>();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

            // Sample session 1
            Session session1 = new Session();
            session1.setTutorId(1L); // Adjust to match existing tutor ID
            session1.setStudentId(1L); // Adjust as needed
            session1.setSessionDate(LocalDateTime.parse("2025-02-15 14:00", formatter));
            session1.setDurationMinutes(90);
            session1.setStatus("completed");
            session1.setNotes("Session on algorithms and data structures");
            Session saved1 = sessionService.saveSession(session1);

            // Sample session 2
            Session session2 = new Session();
            session2.setTutorId(2L); // Adjust to match existing tutor ID
            session2.setStudentId(1L);
            session2.setSessionDate(LocalDateTime.parse("2025-02-18 10:00", formatter));
            session2.setDurationMinutes(90);
            session2.setStatus("completed");
            session2.setNotes("Calculus and linear algebra session");
            Session saved2 = sessionService.saveSession(session2);

            // Sample session 3
            Session session3 = new Session();
            session3.setTutorId(3L); // Adjust to match existing tutor ID
            session3.setStudentId(1L);
            session3.setSessionDate(LocalDateTime.parse("2025-03-05 16:00", formatter));
            session3.setDurationMinutes(90);
            session3.setStatus("completed");
            session3.setNotes("Organic chemistry review");
            Session saved3 = sessionService.saveSession(session3);

            result.put("message", "Test session data created successfully");
            result.put("sessions", List.of(saved1, saved2, saved3));
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/test-data")
    public ResponseEntity<?> getTestSessionData() {
        return createTestSessionData();
    }
}