package com.example.demo.services;

import com.example.demo.models.Tutor;
import com.example.demo.repositories.TutorRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class TutorService {
    private final TutorRepository tutorRepository;

    public TutorService(TutorRepository tutorRepository) {
        this.tutorRepository = tutorRepository;
    }

    public List<Tutor> searchTutorsBySubject(String subject) {
        return tutorRepository.findBySpecialityContainingIgnoreCase(subject);
    }


    public List<Tutor> getAllTutors() {
        return tutorRepository.findAll();
    }

    public List<Tutor> searchTutors(String keyword) {

        if (keyword.contains(" ")) {
            // Split input into first name & last name
            String[] parts = keyword.split(" ", 2);
            String firstName = parts[0];
            String lastName = parts[1];

            //  Search by both first & last name together
            return tutorRepository.findByFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
                    firstName, lastName);
        }

        //  If searching with one keyword (not full name)
        return tutorRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(
                keyword, keyword);
    }


    public List<Tutor> searchTutorsByNameAndSubject(String name, String subject) {

        if (name.contains(" ")) {
            // Split input into first name & last name
            String[] parts = name.split(" ", 2);
            String firstName = parts[0];
            String lastName = parts[1];

            return tutorRepository.findBySpecialityAndFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
                    subject, firstName, lastName);
        }

        // 🔹 If searching with one keyword (not full name)
        return tutorRepository.findBySpecialityAndFirstNameContainingIgnoreCaseOrSpecialityAndLastNameContainingIgnoreCase(
                subject, name, subject, name);
    }

    public Optional<Tutor> findTutorById(Long id) {
        return tutorRepository.findById(id);
    }

    public List<Tutor> getTutorsWithConfirmedBookings(Long studentId) {
        return tutorRepository.findTutorsWithConfirmedBookings(studentId);
    }
}