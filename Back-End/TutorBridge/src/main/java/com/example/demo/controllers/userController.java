package com.example.demo.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class userController {

    @GetMapping("/data")
    public ResponseEntity<List<String>> getData(@RequestParam String role) {
        if ("tutor".equalsIgnoreCase(role)) {
            return ResponseEntity.ok(List.of("Your scheduled classes", "Earnings report"));
        } else {
            return ResponseEntity.ok(List.of("Available tutors", "Your booked sessions"));
        }
    }



}
