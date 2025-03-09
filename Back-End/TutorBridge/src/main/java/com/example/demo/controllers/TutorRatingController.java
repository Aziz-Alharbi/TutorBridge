package com.example.demo.controllers;

import com.example.demo.Session.Session;
import com.example.demo.TutorRating.TutorRating;
import com.example.demo.dto.RatingRequestDTO;
import com.example.demo.services.SessionService;
import com.example.demo.services.TutorRatingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/ratings")
@CrossOrigin(origins = "http://localhost:5173")
public class TutorRatingController {

    private final TutorRatingService tutorRatingService;
    private final SessionService sessionService;

    @Autowired
    public TutorRatingController(TutorRatingService tutorRatingService, SessionService sessionService) {
        this.tutorRatingService = tutorRatingService;
        this.sessionService = sessionService;
    }

    @GetMapping("/tutor/{tutorId}")
    public ResponseEntity<List<TutorRating>> getRatingsByTutorId(@PathVariable Long tutorId) {
        List<TutorRating> ratings = tutorRatingService.getRatingsByTutorId(tutorId);
        return ResponseEntity.ok(ratings);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<TutorRating>> getRatingsByStudentId(@PathVariable Long studentId) {
        List<TutorRating> ratings = tutorRatingService.getRatingsByStudentId(studentId);
        return ResponseEntity.ok(ratings);
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<TutorRating> getRatingBySessionId(@PathVariable Long sessionId) {
        Optional<TutorRating> rating = tutorRatingService.findBySessionId(sessionId);
        return rating.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/tutor/{tutorId}/average")
    public ResponseEntity<Map<String, Object>> getAverageRatingForTutor(@PathVariable Long tutorId) {
        Double averageRating = tutorRatingService.getAverageRatingForTutor(tutorId);
        Long ratingCount = tutorRatingService.getRatingCountForTutor(tutorId);

        Map<String, Object> response = new HashMap<>();
        response.put("tutorId", tutorId);
        response.put("averageRating", averageRating != null ? averageRating : 0);
        response.put("ratingCount", ratingCount);

        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<?> submitRating(@RequestBody RatingRequestDTO ratingRequest) {
        try {
            // Validate that the session exists and is completed
            Session session = sessionService.getCompletedSessionById(ratingRequest.getSessionId());
            if (session == null) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Session not found or not completed"));
            }

            // Check if session has already been rated
            if (tutorRatingService.hasSessionBeenRated(ratingRequest.getSessionId())) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "This session has already been rated"));
            }

            // Validate rating value
            if (ratingRequest.getRating() < 1 || ratingRequest.getRating() > 5) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Rating must be between 1 and 5"));
            }

            // Validate feedback for low ratings
            if (ratingRequest.getRating() <= 2 &&
                    (ratingRequest.getFeedback() == null || ratingRequest.getFeedback().trim().isEmpty())) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Feedback is required for ratings of 2 or lower"));
            }

            // Create and save the rating
            TutorRating newRating = new TutorRating();
            newRating.setSessionId(ratingRequest.getSessionId());
            newRating.setRating(ratingRequest.getRating());
            newRating.setFeedback(ratingRequest.getFeedback());
            newRating.setTutorId(session.getTutorId());
            newRating.setStudentId(session.getStudentId());

            TutorRating savedRating = tutorRatingService.submitRating(newRating);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedRating);
        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to submit rating. Please try again."));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRating(@PathVariable Long id) {
        try {
            Optional<TutorRating> rating = tutorRatingService.getRatingById(id);
            if (rating.isPresent()) {
                tutorRatingService.deleteRating(id);
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete rating. Please try again."));
        }
    }
}