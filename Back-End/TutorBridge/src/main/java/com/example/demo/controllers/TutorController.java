package com.example.controllers;
import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.example.services.TutorService;
import com.example.models.Tutor;


@RestController
@CrossOrigin(origins = "http://localhost:5173")

public class TutorController {
    private final TutorService tutorService;


    @GetMapping("/hello")
    public String hello(){

        System.out.println("Endpoint /hello accessed");
        return "Hello from Spring Boot!";



    }


    public TutorController(TutorService tutorService) {
        this.tutorService = tutorService;
    }

    @GetMapping
    public List<Tutor> getAllTutors() {
        return tutorService.getAllTutors();
    }

}