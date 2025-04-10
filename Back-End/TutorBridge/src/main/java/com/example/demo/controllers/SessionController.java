package com.example.demo.controllers;

import com.example.demo.models.Session;
import com.example.demo.models.TutorRating;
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

    private final Map<Long, String> tutorNameMap;
    private final Map<Long, String> studentNameMap;

    @Autowired
    public SessionController(
            SessionService sessionService,
            TutorService tutorService,
            TutorRatingService tutorRatingService) {
        this.sessionService = sessionService;
        this.tutorService = tutorService;
        this.tutorRatingService = tutorRatingService;

        this.tutorNameMap = new HashMap<>();
        tutorNameMap.put(1L, "Roger Marcus");
        tutorNameMap.put(2L, "Emma Thompson");
        tutorNameMap.put(3L, "Luka Don");
        tutorNameMap.put(4L, "2025 test");
        tutorNameMap.put(5L, "New Tutor");

        this.studentNameMap = new HashMap<>();
        studentNameMap.put(1L, "Alex Johnson");
        studentNameMap.put(2L, "Maya Wilson");
        studentNameMap.put(3L, "Tyler Greene");
        studentNameMap.put(23L, "Student 23");
    }

    private SessionResponseDTO createSessionDTO(Session session) {
        Optional<Tutor> tutor = tutorService.findTutorById(session.getTutorId());
        boolean isRated = tutorRatingService.hasSessionBeenRated(session.getId());

        Integer rating = null;
        if (isRated) {
            Optional<TutorRating> ratingObj = tutorRatingService.findBySessionId(session.getId());
            if (ratingObj.isPresent()) {
                rating = ratingObj.get().getRating();
            }
        }

        SessionResponseDTO dto = SessionResponseDTO.fromSession(session, tutor.orElse(null), isRated, rating);
        setTutorNameInDTO(dto, session.getTutorId());
        setStudentNameInDTO(dto, session.getStudentId());

        return dto;
    }

    private void setTutorNameInDTO(SessionResponseDTO dto, Long tutorId) {
        if (tutorNameMap.containsKey(tutorId)) {
            dto.setTutorName(tutorNameMap.get(tutorId));
        } else {
            dto.setTutorName("Tutor " + tutorId);
        }
    }

    private void setStudentNameInDTO(SessionResponseDTO dto, Long studentId) {
        if (studentNameMap.containsKey(studentId)) {
            dto.setStudentName(studentNameMap.get(studentId));
        } else {
            dto.setStudentName("Student " + studentId);
        }
    }

    @GetMapping
    public ResponseEntity<List<SessionResponseDTO>> getAllSessions() {
        List<Session> sessions = sessionService.getAllSessions();
        List<SessionResponseDTO> sessionDTOs = sessions.stream()
                .map(this::createSessionDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(sessionDTOs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SessionResponseDTO> getSessionById(@PathVariable Long id) {
        Optional<Session> sessionOpt = sessionService.getSessionById(id);
        if (sessionOpt.isPresent()) {
            SessionResponseDTO dto = createSessionDTO(sessionOpt.get());
            return ResponseEntity.ok(dto);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<SessionResponseDTO>> getSessionsByStudentId(@PathVariable Long studentId) {
        List<Session> sessions = sessionService.getSessionsByStudentId(studentId);
        List<SessionResponseDTO> sessionDTOs = sessions.stream()
                .map(this::createSessionDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(sessionDTOs);
    }

    @GetMapping("/student/{studentId}/completed")
    public ResponseEntity<List<SessionResponseDTO>> getCompletedSessionsByStudentId(@PathVariable Long studentId) {
        List<Session> sessions = sessionService.getCompletedSessionsByStudentId(studentId);
        List<SessionResponseDTO> sessionDTOs = sessions.stream()
                .map(this::createSessionDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(sessionDTOs);
    }

    @GetMapping("/tutor/{tutorId}")
    public ResponseEntity<List<SessionResponseDTO>> getSessionsByTutorId(@PathVariable Long tutorId) {
        try {
            System.out.println("Fetching sessions for tutor ID: " + tutorId);
            List<Session> sessions = sessionService.getSessionsByTutorId(tutorId);
            List<SessionResponseDTO> sessionDTOs = sessions.stream()
                    .map(this::createSessionDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(sessionDTOs);
        } catch (Exception e) {
            System.err.println("Error retrieving tutor sessions: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/tutor/{tutorId}/completed")
    public ResponseEntity<List<SessionResponseDTO>> getCompletedSessionsByTutorId(@PathVariable Long tutorId) {
        try {
            List<Session> sessions = sessionService.getCompletedSessionsByTutorId(tutorId);
            List<SessionResponseDTO> sessionDTOs = sessions.stream()
                    .map(this::createSessionDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(sessionDTOs);
        } catch (Exception e) {
            System.err.println("Error retrieving completed tutor sessions: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<SessionResponseDTO> updateSessionStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        Session updatedSession = sessionService.updateSessionStatus(id, status);
        if (updatedSession != null) {
            SessionResponseDTO dto = createSessionDTO(updatedSession);
            return ResponseEntity.ok(dto);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<?> addSession(@RequestBody Map<String, Object> sessionData) {
        try {
            Session newSession = new Session();
            final Long tutorId;

            if (sessionData.containsKey("tutorId") && sessionData.containsKey("tutorName")) {
                final Long providedId = Long.valueOf(sessionData.get("tutorId").toString());
                final String providedName = sessionData.get("tutorName").toString();

                tutorNameMap.put(providedId, providedName);
                tutorId = providedId;
                newSession.setTutorId(tutorId);
            }
            else if (sessionData.containsKey("tutorName")) {
                final String providedName = sessionData.get("tutorName").toString();

                Optional<Long> foundTutorId = tutorNameMap.entrySet().stream()
                        .filter(entry -> entry.getValue().equalsIgnoreCase(providedName))
                        .map(Map.Entry::getKey)
                        .findFirst();

                if (foundTutorId.isPresent()) {
                    tutorId = foundTutorId.get();
                } else {
                    tutorId = tutorNameMap.keySet().stream()
                            .max(Long::compareTo)
                            .orElse(0L) + 1;
                    tutorNameMap.put(tutorId, providedName);
                }
                newSession.setTutorId(tutorId);
            }
            else if (sessionData.containsKey("tutorId")) {
                tutorId = Long.valueOf(sessionData.get("tutorId").toString());
                newSession.setTutorId(tutorId);
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Either tutorId or tutorName is required"));
            }

            if (sessionData.containsKey("studentId")) {
                Long studentId = Long.valueOf(sessionData.get("studentId").toString());
                newSession.setStudentId(studentId);

                if (sessionData.containsKey("studentName")) {
                    String studentName = sessionData.get("studentName").toString();
                    studentNameMap.put(studentId, studentName);
                }
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "studentId is required"));
            }

            if (sessionData.containsKey("bookingId")) {
                newSession.setBookingId(Long.valueOf(sessionData.get("bookingId").toString()));
            }

            if (sessionData.containsKey("sessionDate")) {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
                newSession.setSessionDate(LocalDateTime.parse(sessionData.get("sessionDate").toString(), formatter));
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "sessionDate is required"));
            }

            if (sessionData.containsKey("durationMinutes")) {
                newSession.setDurationMinutes(Integer.valueOf(sessionData.get("durationMinutes").toString()));
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "durationMinutes is required"));
            }

            if (sessionData.containsKey("status")) {
                newSession.setStatus(sessionData.get("status").toString());
            } else {
                newSession.setStatus("scheduled");
            }

            if (sessionData.containsKey("notes")) {
                newSession.setNotes(sessionData.get("notes").toString());
            }

            Session savedSession = sessionService.saveSession(newSession);

            Map<String, Object> response = new HashMap<>();
            response.put("id", savedSession.getId());
            response.put("tutorId", savedSession.getTutorId());
            response.put("tutorName", tutorNameMap.getOrDefault(savedSession.getTutorId(), "Tutor " + savedSession.getTutorId()));
            response.put("studentId", savedSession.getStudentId());
            response.put("studentName", studentNameMap.getOrDefault(savedSession.getStudentId(), "Student " + savedSession.getStudentId()));
            response.put("sessionDate", savedSession.getSessionDate().toString());
            response.put("durationMinutes", savedSession.getDurationMinutes());
            response.put("status", savedSession.getStatus());
            response.put("notes", savedSession.getNotes());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/tutors")
    public ResponseEntity<?> addTutor(@RequestBody Map<String, Object> tutorData) {
        try {
            if (!tutorData.containsKey("id") || !tutorData.containsKey("name")) {
                return ResponseEntity.badRequest().body(Map.of("error", "Tutor id and name are required"));
            }

            Long id = Long.valueOf(tutorData.get("id").toString());
            String name = tutorData.get("name").toString();

            tutorNameMap.put(id, name);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "id", id,
                    "name", name,
                    "message", "Tutor added successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/tutors")
    public ResponseEntity<Map<String, String>> getAllTutors() {
        Map<String, String> tutors = tutorNameMap.entrySet().stream()
                .collect(Collectors.toMap(
                        entry -> entry.getKey().toString(),
                        Map.Entry::getValue
                ));
        return ResponseEntity.ok(tutors);
    }

    @PostMapping("/students")
    public ResponseEntity<?> addStudent(@RequestBody Map<String, Object> studentData) {
        try {
            if (!studentData.containsKey("id") || !studentData.containsKey("name")) {
                return ResponseEntity.badRequest().body(Map.of("error", "Student id and name are required"));
            }

            Long id = Long.valueOf(studentData.get("id").toString());
            String name = studentData.get("name").toString();

            studentNameMap.put(id, name);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "id", id,
                    "name", name,
                    "message", "Student added successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/students")
    public ResponseEntity<Map<String, String>> getAllStudents() {
        Map<String, String> students = studentNameMap.entrySet().stream()
                .collect(Collectors.toMap(
                        entry -> entry.getKey().toString(),
                        Map.Entry::getValue
                ));
        return ResponseEntity.ok(students);
    }
}