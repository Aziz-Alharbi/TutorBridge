package com.example.demo.controllers;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PaymentController {

    @PostMapping("/validate")
    public ResponseEntity<?> validateCard(@RequestBody Map<String, String> cardDetails) {
        // In a real application, this would validate against a payment processor
        // For demo purposes, we'll just check if the card number is 16 digits
        String cardNumber = cardDetails.get("cardNumber");
        String expiry = cardDetails.get("expiry");
        String cvv = cardDetails.get("cvv");
        String name = cardDetails.get("name");

        if (cardNumber == null || cardNumber.length() != 16 || !cardNumber.matches("\\d+")) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid card number"
            ));
        }

        if (expiry == null || !expiry.matches("^(0[1-9]|1[0-2])/\\d{2}$")) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid expiry date"
            ));
        }

        if (cvv == null || !cvv.matches("\\d{3}")) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid CVV"
            ));
        }

        if (name == null || name.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Cardholder name is required"
            ));
        }

        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Card validation successful"
        ));
    }

    @PostMapping("/process")
    public ResponseEntity<?> processPayment(@RequestBody Map<String, Object> paymentDetails) {
        // In a real application, this would process the payment through a payment gateway
        // For demo purposes, we'll just simulate a successful payment
        String cardNumber = (String) paymentDetails.get("cardNumber");
        Object amountObj = paymentDetails.get("amount");
        String amount = amountObj != null ? amountObj.toString() : null;
        String plan = (String) paymentDetails.get("plan");

        if (cardNumber == null || cardNumber.length() != 16 || !cardNumber.matches("\\d+")) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid card number"
            ));
        }

        // Simulate payment processing delay
        try {
            Thread.sleep(1500);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Payment processed successfully",
            "transactionId", "DEMO-" + System.currentTimeMillis(),
            "amount", amount,
            "plan", plan
        ));
    }
} 