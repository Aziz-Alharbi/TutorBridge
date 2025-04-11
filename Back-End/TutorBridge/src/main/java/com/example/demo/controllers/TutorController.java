package com.example.demo.controllers;

import com.example.demo.models.Tutor;
import com.example.demo.services.TutorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/tutors")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TutorController {

    private final TutorService tutorService;

    public TutorController(TutorService tutorService) {
        this.tutorService = tutorService;
    }

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getCurrentTutorProfile(HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"tutor".equals(role) || userId == null) {
            return ResponseEntity.status(401).build();
        }

        Long tutorId = Long.parseLong(userId.toString());
        Optional<Tutor> optionalTutor = tutorService.findTutorById(tutorId);

        if (optionalTutor.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Tutor tutor = optionalTutor.get();

        Map<String, Object> profile = Map.of(
                "firstName", tutor.getFirstName(),
                "lastName", tutor.getLastName(),
                "degreeProgram", tutor.getDegreeProgram(),
                "yearOfStudy", tutor.getYearOfStudy(),
                "speciality", tutor.getSpeciality(),
                "bio", tutor.getBio(),
                "profilePicture", tutor.getProfilePicture() != null ? tutor.getProfilePicture() : ""
        );

        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<Tutor> updateCurrentTutorProfile(@RequestBody Tutor updatedData, HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"tutor".equals(role) || userId == null) {
            return ResponseEntity.status(401).build();
        }

        Integer year = updatedData.getYearOfStudy();
        if (year != null && (year < 1 || year > 6)) {
            return ResponseEntity.badRequest().build();
        }

        Long tutorId = Long.parseLong(userId.toString());
        Tutor updatedTutor = tutorService.updateTutorProfile(tutorId, updatedData);

        if (updatedTutor == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(updatedTutor);
    }

    @PutMapping("/profile/picture")
    public ResponseEntity<?> updateTutorProfilePicture(@RequestBody Map<String, String> payload, HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"tutor".equals(role) || userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Long tutorId = Long.parseLong(userId.toString());
        String profilePicture = payload.get("profilePicture");

        boolean success = tutorService.updateProfilePicture(tutorId, profilePicture);

        if (!success) {
            return ResponseEntity.status(404).body("Tutor not found");
        }

        return ResponseEntity.ok("Profile picture updated");
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getTutorStats(HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"tutor".equals(role) || userId == null) {
            return ResponseEntity.status(401).build();
        }

        Long tutorId = Long.parseLong(userId.toString());
        System.out.println("Tutor ID from session: " + tutorId);

        Map<String, Object> stats = tutorService.calculateTutorStats(tutorId);
        return ResponseEntity.ok(stats);
    }
}

