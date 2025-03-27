package com.example.demo.services;

import com.example.demo.Session.Session;
import com.example.demo.TutorRating.TutorRating;
import com.example.demo.models.Tutor;
import com.example.demo.repositories.SessionRepository;
import com.example.demo.repositories.TutorRatingRepository;
import com.example.demo.repositories.TutorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class TutorRatingService {

    private final TutorRatingRepository tutorRatingRepository;
    private final SessionRepository sessionRepository;
    private final TutorRepository tutorRepository;

    @Autowired
    public TutorRatingService(
            TutorRatingRepository tutorRatingRepository,
            SessionRepository sessionRepository,
            TutorRepository tutorRepository) {
        this.tutorRatingRepository = tutorRatingRepository;
        this.sessionRepository = sessionRepository;
        this.tutorRepository = tutorRepository;
    }

    public List<TutorRating> getAllRatings() {
        return tutorRatingRepository.findAll();
    }

    public Optional<TutorRating> getRatingById(Long id) {
        return tutorRatingRepository.findById(id);
    }

    public List<TutorRating> getRatingsByTutorId(Long tutorId) {
        return tutorRatingRepository.findByTutorId(tutorId);
    }

    public List<TutorRating> getRatingsByStudentId(Long studentId) {
        return tutorRatingRepository.findByStudentId(studentId);
    }

    public Optional<TutorRating> findBySessionId(Long sessionId) {
        return tutorRatingRepository.findBySessionId(sessionId);
    }

    public boolean hasSessionBeenRated(Long sessionId) {
        return findBySessionId(sessionId).isPresent();
    }

    public Double getAverageRatingForTutor(Long tutorId) {
        return tutorRatingRepository.calculateAverageRatingForTutor(tutorId);
    }

    public Long getRatingCountForTutor(Long tutorId) {
        return tutorRatingRepository.countRatingsForTutor(tutorId);
    }

    @Transactional
    public TutorRating submitRating(TutorRating rating) {
        // Validate that the session exists and is completed
        Session session = sessionRepository.findCompletedSessionById(rating.getSessionId());
        if (session == null) {
            throw new IllegalArgumentException("Cannot rate a session that does not exist or is not completed");
        }

        // Check if session has already been rated
        if (hasSessionBeenRated(rating.getSessionId())) {
            throw new IllegalArgumentException("This session has already been rated");
        }

        // Validate rating range
        if (rating.getRating() < 1 || rating.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }

        // Require feedback for low ratings
        if (rating.getRating() <= 2 && (rating.getFeedback() == null || rating.getFeedback().trim().isEmpty())) {
            throw new IllegalArgumentException("Feedback is required for ratings of 2 or lower");
        }

        // Set tutor and student IDs from the session
        rating.setTutorId(session.getTutorId());
        rating.setStudentId(session.getStudentId());

        // Save the rating
        TutorRating savedRating = tutorRatingRepository.save(rating);

        // Update tutor's average rating
        updateTutorAverageRating(session.getTutorId());

        return savedRating;
    }

    @Transactional
    public void updateTutorAverageRating(Long tutorId) {
        Double averageRating = tutorRatingRepository.calculateAverageRatingForTutor(tutorId);
        if (averageRating != null) {
            Optional<Tutor> optionalTutor = tutorRepository.findById(tutorId);
            if (optionalTutor.isPresent()) {
                Tutor tutor = optionalTutor.get();
                tutor.setRating(averageRating.intValue());
                tutorRepository.save(tutor);
            }
        }
    }

    public void deleteRating(Long id) {
        Optional<TutorRating> optionalRating = tutorRatingRepository.findById(id);
        if (optionalRating.isPresent()) {
            Long tutorId = optionalRating.get().getTutorId();
            tutorRatingRepository.deleteById(id);
            updateTutorAverageRating(tutorId);
        }
    }
}