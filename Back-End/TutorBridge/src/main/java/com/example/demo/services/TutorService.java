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

    public List<Tutor> getAllTutors() {
        return tutorRepository.findAll();
    }


    public Optional<Tutor> findTutorById(Long id) {
        return tutorRepository.findById(id);
    }
}
