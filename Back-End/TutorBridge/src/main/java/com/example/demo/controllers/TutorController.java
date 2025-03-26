package com.example.demo.controllers;
import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.demo.services.TutorService;
import com.example.demo.models.Tutor;

@RequestMapping("/api/tutors")
@RestController
@CrossOrigin(origins = "http://localhost:5173")

public class TutorController {
    private final TutorService tutorService;

    public TutorController(TutorService tutorService) {
        this.tutorService = tutorService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tutor> getTutorById(@PathVariable Long id) {
        Optional<Tutor> tutor = tutorService.findTutorById(id);
        return tutor.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<Tutor> getTutors(@RequestParam(required = false) String search,
                                 @RequestParam(required = false) String subject) {
        if (search != null && !search.isEmpty() && subject != null && !subject.isEmpty()) {
            return tutorService.searchTutorsByNameAndSubject(search, subject);
        }
        if (search != null && !search.isEmpty()) {
            return tutorService.searchTutors(search);
        }
        if (subject != null && !subject.isEmpty()) {
            return tutorService.searchTutorsBySubject(subject);
        }
        return tutorService.getAllTutors();
    }



}