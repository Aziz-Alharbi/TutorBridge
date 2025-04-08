package com.example.demo.controllers;

import com.example.demo.models.Tutor;
import com.example.demo.services.TutorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import java.util.List;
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
    public ResponseEntity<Tutor> getCurrentTutorProfile(HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"tutor".equals(role) || userId == null) {
            return ResponseEntity.status(401).build(); // Unauthorized
        }

        Long tutorId = Long.parseLong(userId.toString());
        return tutorService.findTutorById(tutorId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/profile")
    public ResponseEntity<Tutor> updateCurrentTutorProfile(@RequestBody Tutor updatedData, HttpSession session) {
        Object role = session.getAttribute("role");
        Object userId = session.getAttribute("userId");

        if (role == null || !"tutor".equals(role) || userId == null) {
            return ResponseEntity.status(401).build();
        }

        Long tutorId = Long.parseLong(userId.toString());
        Tutor updatedTutor = tutorService.updateTutorProfile(tutorId, updatedData);

        if (updatedTutor == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(updatedTutor);
    }
}
