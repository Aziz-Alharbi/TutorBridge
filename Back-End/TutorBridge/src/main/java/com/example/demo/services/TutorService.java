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
        return tutorRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(keyword, keyword);
    }
    public List<Tutor> searchTutorsByNameAndSubject(String name, String subject) {
        return tutorRepository.findByFirstNameContainingIgnoreCaseAndSpecialityContainingIgnoreCaseOrLastNameContainingIgnoreCaseAndSpecialityContainingIgnoreCase(
                name, subject, name, subject
        );
    }












    public Optional<Tutor> findTutorById(Long id) {
        return tutorRepository.findById(id);
    }








}
