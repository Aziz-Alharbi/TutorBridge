package com.example.demo.controllers;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.models.Student;
import com.example.demo.models.Subscription;
import com.example.demo.repositories.StudentRepository;
import com.example.demo.repositories.SubscriptionRepository;

@RestController
@RequestMapping("/api/subscriptions")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class SubscriptionController {

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentSubscriptions(@PathVariable Long studentId) {
        try {
            if (!studentRepository.existsById(studentId)) {
                return ResponseEntity.status(404)
                    .body(Map.of("error", "Student not found"));
            }

            List<Subscription> subscriptions = subscriptionRepository.findByStudentIdOrderByStartDateDesc(studentId);
            return ResponseEntity.ok(subscriptions);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                .body(Map.of("error", "Failed to fetch subscriptions: " + e.getMessage()));
        }
    }

    @GetMapping("/student/{studentId}/active")
    public ResponseEntity<?> getActiveSubscription(@PathVariable Long studentId) {
        try {
            System.out.println("Fetching active subscription for student ID: " + studentId);
            
            if (!studentRepository.existsById(studentId)) {
                System.out.println("Student not found with ID: " + studentId);
                return ResponseEntity.status(404)
                    .body(Map.of("error", "Student not found"));
            }

            System.out.println("Student exists, searching for active subscription");
            
            // Get all active subscriptions
            List<Subscription> activeSubscriptions = subscriptionRepository.findByStudentIdAndActiveTrue(studentId);
            
            if (activeSubscriptions.isEmpty()) {
                System.out.println("No active subscription found for student ID: " + studentId);
                return ResponseEntity.ok(Map.of("message", "No active subscription found"));
            }
            
            // Sort by start date to get the most recent
            activeSubscriptions.sort((a, b) -> b.getStartDate().compareTo(a.getStartDate()));
            
            // Get the most recent subscription
            Subscription mostRecent = activeSubscriptions.get(0);
            
            // Deactivate all other active subscriptions
            for (int i = 1; i < activeSubscriptions.size(); i++) {
                Subscription sub = activeSubscriptions.get(i);
                sub.setActive(false);
                subscriptionRepository.save(sub);
                System.out.println("Deactivated older subscription: " + sub.getId());
            }
            
            System.out.println("Found active subscription:");
            System.out.println("Subscription ID: " + mostRecent.getId());
            System.out.println("Plan Name: " + mostRecent.getPlanName());
            System.out.println("Hours: " + mostRecent.getHours());
            System.out.println("Price: " + mostRecent.getPrice());
            System.out.println("Start Date: " + mostRecent.getStartDate());
            System.out.println("End Date: " + mostRecent.getEndDate());
            
            return ResponseEntity.ok(mostRecent);
        } catch (Exception e) {
            System.err.println("Error fetching active subscription: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                .body(Map.of("error", "Failed to fetch active subscription: " + e.getMessage()));
        }
    }

    @PostMapping("/student/{studentId}")
    public ResponseEntity<?> createSubscription(
            @PathVariable Long studentId,
            @RequestBody Map<String, Object> subscriptionDetails) {
        try {
            // Log the incoming request
            System.out.println("Creating subscription for student ID: " + studentId);
            System.out.println("Subscription details: " + subscriptionDetails);

            // Validate student exists
            Optional<Student> studentOpt = studentRepository.findById(studentId);
            if (studentOpt.isEmpty()) {
                System.out.println("Student not found with ID: " + studentId);
                return ResponseEntity.status(404)
                    .body(Map.of("error", "Student not found with ID: " + studentId));
            }
            Student student = studentOpt.get();

            System.out.println("Found student: " + student.getFirstName() + " " + student.getLastName());
            System.out.println("Student ID: " + student.getId());

            // Validate required fields
            if (!subscriptionDetails.containsKey("planName") || 
                !subscriptionDetails.containsKey("price") || 
                !subscriptionDetails.containsKey("hours")) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Missing required fields: planName, price, hours"));
            }

            // Deactivate any existing active subscriptions
            List<Subscription> existingActive = subscriptionRepository.findByStudentIdAndActiveTrue(studentId);
            for (Subscription activeSub : existingActive) {
                activeSub.setActive(false);
                subscriptionRepository.save(activeSub);
                System.out.println("Deactivated existing subscription: " + activeSub.getId());
            }

            // Create new subscription
            String planName = (String) subscriptionDetails.get("planName");
            Double price = Double.parseDouble(subscriptionDetails.get("price").toString());
            Integer hours = Integer.parseInt(subscriptionDetails.get("hours").toString());

            System.out.println("Creating subscription with values:");
            System.out.println("Plan Name: " + planName);
            System.out.println("Price: " + price);
            System.out.println("Hours: " + hours);

            Subscription subscription = new Subscription(student, planName, price, hours);

            // Log the subscription before saving
            System.out.println("Subscription object created with:");
            System.out.println("Student: " + subscription.getStudent().getId());
            System.out.println("Plan Name: " + subscription.getPlanName());
            System.out.println("Price: " + subscription.getPrice());
            System.out.println("Hours: " + subscription.getHours());
            System.out.println("Start Date: " + subscription.getStartDate());
            System.out.println("End Date: " + subscription.getEndDate());
            System.out.println("Active: " + subscription.isActive());

            Subscription savedSubscription = subscriptionRepository.save(subscription);
            System.out.println("Subscription saved successfully with ID: " + savedSubscription.getId());
            
            return ResponseEntity.ok(savedSubscription);
        } catch (NumberFormatException e) {
            System.err.println("Number format error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Invalid price or hours format: " + e.getMessage()));
        } catch (Exception e) {
            System.err.println("Error creating subscription: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                .body(Map.of("error", "Failed to create subscription: " + e.getMessage()));
        }
    }
} 