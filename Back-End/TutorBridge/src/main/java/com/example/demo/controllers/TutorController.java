package com.example.demo.controllers;

import com.example.demo.models.Tutor;
import com.example.demo.services.TutorService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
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
            return ResponseEntity.status(401).build(); // Unauthorized
        }

        Long tutorId = Long.parseLong(userId.toString());
        Optional<Tutor> optionalTutor = tutorService.findTutorById(tutorId);

        if (optionalTutor.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Tutor tutor = optionalTutor.get();

        // Use HashMap to avoid Map.of null-value crashes
        Map<String, Object> profile = new HashMap<>();
        profile.put("firstName", tutor.getFirstName());
        profile.put("lastName", tutor.getLastName());
        profile.put("degreeProgram", tutor.getDegreeProgram());
        profile.put("yearOfStudy", tutor.getYearOfStudy());
        profile.put("speciality", tutor.getSpeciality());
        profile.put("bio", tutor.getBio());
        profile.put("profilePicture", tutor.getProfilePicture() != null ? tutor.getProfilePicture() : "");

        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<Tutor> updateCurrentTutorProfile(@RequestBody Tutor updatedData, HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"tutor".equals(role) || userId == null) {
            return ResponseEntity.status(401).build();
        }

        // Enforce valid yearOfStudy range (1–6)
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
}
