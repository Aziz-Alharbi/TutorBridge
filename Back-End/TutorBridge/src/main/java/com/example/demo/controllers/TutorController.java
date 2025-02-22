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


//    @GetMapping("/hello")
//    public String hello(){
//        System.out.println("Endpoint /hello accessed");
//        return "Hello from Spring Boot!";
//    }


    public TutorController(TutorService tutorService) {
        this.tutorService = tutorService;
    }

    @GetMapping
    public List<Tutor> getAllTutors() {
        return tutorService.getAllTutors();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tutor> getTutorById(@PathVariable Long id) {
        Optional<Tutor> tutor = tutorService.findTutorById(id);
        return tutor.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

}