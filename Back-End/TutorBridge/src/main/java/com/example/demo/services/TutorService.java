package com.example.demo.services;

import com.example.demo.models.Session;
import com.example.demo.models.Tutor;
import com.example.demo.repositories.SessionRepository;
import com.example.demo.repositories.TutorRatingRepository;
import com.example.demo.repositories.TutorRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class TutorService {

    private final TutorRepository tutorRepository;
    private final TutorRatingRepository tutorRatingRepository;
    private final SessionRepository sessionRepository;

    public TutorService(TutorRepository tutorRepository,
                        TutorRatingRepository tutorRatingRepository,
                        SessionRepository sessionRepository) {
        this.tutorRepository = tutorRepository;
        this.tutorRatingRepository = tutorRatingRepository;
        this.sessionRepository = sessionRepository;
    }

    public Optional<Tutor> findTutorById(Long id) {
        return tutorRepository.findById(id);
    }

    public Tutor updateTutorProfile(Long id, Tutor updatedData) {
        Optional<Tutor> optionalTutor = tutorRepository.findById(id);
        if (optionalTutor.isEmpty()) {
            return null;
        }

        Tutor tutor = optionalTutor.get();

        tutor.setFirstName(updatedData.getFirstName());
        tutor.setLastName(updatedData.getLastName());
        tutor.setBio(updatedData.getBio());
        tutor.setSpeciality(updatedData.getSpeciality());
        tutor.setDegreeProgram(updatedData.getDegreeProgram());
        tutor.setYearOfStudy(updatedData.getYearOfStudy());

        return tutorRepository.save(tutor);
    }

    public boolean updateProfilePicture(Long tutorId, String profilePicture) {
        Optional<Tutor> optionalTutor = tutorRepository.findById(tutorId);
        if (optionalTutor.isPresent()) {
            Tutor tutor = optionalTutor.get();
            tutor.setProfilePicture(profilePicture);
            tutorRepository.save(tutor);
            return true;
        }
        return false;
    }

    // ✅ DEBUG-ENHANCED METHOD: For checking certificate stats issue
    public Map<String, Object> calculateTutorStats(Long tutorId) {
        System.out.println("▶️ [calculateTutorStats] Called for tutor ID: " + tutorId);

        // Check if tutor even exists
        boolean exists = tutorRepository.existsById(tutorId);
        System.out.println("🧠 Tutor exists: " + exists);

        Double rating = tutorRatingRepository.calculateAverageRatingForTutor(tutorId);
        System.out.println("⭐ Average Rating fetched: " + rating);

        List<Session> completedSessions = sessionRepository.findCompletedSessionsByTutorId(tutorId);
        System.out.println("📚 Completed sessions count: " + completedSessions.size());

        Set<Long> uniqueStudentIds = new HashSet<>();
        int totalMinutes = 0;

        for (Session session : completedSessions) {
            uniqueStudentIds.add(session.getStudentId());
            totalMinutes += session.getDurationMinutes();
        }

        double totalHours = totalMinutes / 60.0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("rating", rating != null ? Math.round(rating * 100.0) / 100.0 : 0.0); // round to 2dp
        stats.put("studentsTaught", uniqueStudentIds.size());
        stats.put("hoursTaught", Math.round(totalHours * 10.0) / 10.0); // 1dp for hours

        System.out.println("📊 Final Stats → Rating: " + stats.get("rating")
                + ", Students: " + stats.get("studentsTaught")
                + ", Hours: " + stats.get("hoursTaught"));

        return stats;
    }
}

