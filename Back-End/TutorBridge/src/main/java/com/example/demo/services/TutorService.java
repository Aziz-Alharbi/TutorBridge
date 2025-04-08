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

    public List<Tutor> searchTutorsBySpeciality(String speciality) {
        return tutorRepository.findBySpecialityContainingIgnoreCase(speciality);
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

    public List<Tutor> searchTutorsByNameAndSpeciality(String name, String speciality) {
        if (name.contains(" ")) {
            String[] parts = name.split(" ", 2);
            String firstName = parts[0];
            String lastName = parts[1];

            return tutorRepository.findBySpecialityAndFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
                    speciality, firstName, lastName);
        }

        return tutorRepository.findBySpecialityAndFirstNameContainingIgnoreCaseOrSpecialityAndLastNameContainingIgnoreCase(
                speciality, name, speciality, name);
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
}
