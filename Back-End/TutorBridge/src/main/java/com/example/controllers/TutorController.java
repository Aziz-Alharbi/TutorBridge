package com.example.controllers;


import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
@RestController
@CrossOrigin(origins = "http://localhost:5173")

public class TutorController {
    @GetMapping("/hello")
    public String hello(){


        return "Hello from Spring Boot!";


    }
    
    
    
    @PostMapping("/Math")
    public String Math(@RequestBody String input) {
    	

    	return "this is it" + input;
    }
    
    
    
}