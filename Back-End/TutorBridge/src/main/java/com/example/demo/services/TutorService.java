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
            String[] parts = keyword.split(" ", 2);
            String firstName = parts[0];
            String lastName = parts[1];

            return tutorRepository.findByFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
                    firstName, lastName);
        }

        return tutorRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(
                keyword, keyword);
    }

    public List<Tutor> searchTutorsByNameAndSubject(String name, String subject) {
        if (name.contains(" ")) {
            String[] parts = name.split(" ", 2);
            String firstName = parts[0];
            String lastName = parts[1];

            return tutorRepository.findBySpecialityAndFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
                    subject, firstName, lastName);
        }

        return tutorRepository.findBySpecialityAndFirstNameContainingIgnoreCaseOrSpecialityAndLastNameContainingIgnoreCase(
                subject, name, subject, name);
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
        tutor.setSubject(updatedData.getSubject());

        return tutorRepository.save(tutor);
    }
}
