package com.example.demo.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.models.Card;
import com.example.demo.models.Student;
import com.example.demo.repositories.CardRepository;
import com.example.demo.repositories.StudentRepository;

@RestController
@RequestMapping("/api/cards")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class CardController {

    @Autowired
    private CardRepository cardRepository;

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentCards(@PathVariable Long studentId) {
        try {
            System.out.println("Fetching cards for student ID: " + studentId);
            
            // First check if student exists
            if (!studentRepository.existsById(studentId)) {
                System.out.println("Student not found with ID: " + studentId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Student not found"));
            }

            // Get cards directly using the new repository method
            List<Card> cards = cardRepository.findCardsByStudentId(studentId);
            
            System.out.println("Found " + cards.size() + " cards for student " + studentId);
            if (cards.isEmpty()) {
                System.out.println("No cards found for student " + studentId);
                return ResponseEntity.ok(List.of());
            }

            // Log each card's details
            cards.forEach(card -> {
                System.out.println("Card details - ID: " + card.getId() + 
                                 ", Name: " + card.getName() +
                                 ", Number: " + card.getCardNumber() + 
                                 ", Expiry: " + card.getExpiry() +
                                 ", Default: " + card.isDefault());
            });
            
            return ResponseEntity.ok(cards);
        } catch (Exception e) {
            System.out.println("Error in getStudentCards: " + e.getMessage());
            e.printStackTrace(); // Print full stack trace
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch cards: " + e.getMessage()));
        }
    }

    @PostMapping("/student/{studentId}")
    public ResponseEntity<?> addCard(@PathVariable Long studentId, @RequestBody Map<String, String> cardDetails) {
        Student student = studentRepository.findById(studentId)
            .orElse(null);
            
        if (student == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Student not found"));
        }

        // Check if card number already exists for this student
        if (cardRepository.existsByStudentAndCardNumber(student, cardDetails.get("cardNumber"))) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Card number already exists for this student"));
        }

        // Check if student already has 2 cards
        List<Card> existingCards = cardRepository.findByStudent(student);
        if (existingCards.size() >= 2) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Maximum number of cards (2) reached"));
        }

        Card card = new Card();
        card.setName(cardDetails.get("name"));
        card.setCardNumber(cardDetails.get("cardNumber"));
        card.setExpiry(cardDetails.get("expiry"));
        card.setCvv(cardDetails.get("cvv"));
        card.setStudent(student);
        
        // If this is the first card, set it as default
        if (existingCards.isEmpty()) {
            card.setDefault(true);
        } else {
            card.setDefault(false);
        }

        Card savedCard = cardRepository.save(card);
        return ResponseEntity.ok(savedCard);
    }

    @PutMapping("/{cardId}/default")
    public ResponseEntity<?> setDefaultCard(@PathVariable Long cardId) {
        Card card = cardRepository.findById(cardId)
            .orElse(null);
            
        if (card == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Card not found"));
        }

        // Remove default from other cards
        List<Card> studentCards = cardRepository.findByStudent(card.getStudent());
        studentCards.forEach(c -> c.setDefault(false));
        cardRepository.saveAll(studentCards);

        // Set this card as default
        card.setDefault(true);
        Card updatedCard = cardRepository.save(card);
        return ResponseEntity.ok(updatedCard);
    }

    @DeleteMapping("/{cardId}")
    @Transactional
    public ResponseEntity<?> deleteCard(@PathVariable Long cardId) {
        try {
            System.out.println("Starting deletion process for card ID: " + cardId);
            
            // First, find the card
            Card card = cardRepository.findById(cardId)
                .orElse(null);
                
            if (card == null) {
                System.out.println("Card not found with ID: " + cardId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Card not found"));
            }

            System.out.println("Found card: " + card.getId() + " for student: " + card.getStudent().getId());

            // Get the current user's ID from the request
            Long currentUserId = card.getStudent().getId();
            
            // Verify that the card belongs to the current user
            if (!currentUserId.equals(card.getStudent().getId())) {
                System.out.println("Card does not belong to current user");
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "You can only delete your own cards"));
            }

            // If deleting default card, set another card as default if available
            if (card.isDefault()) {
                System.out.println("Deleting default card, updating other cards");
                List<Card> studentCards = cardRepository.findByStudent(card.getStudent());
                studentCards.remove(card);
                if (!studentCards.isEmpty()) {
                    studentCards.get(0).setDefault(true);
                    cardRepository.saveAll(studentCards);
                }
            }

            // Get the student and remove the card from their collection
            Student student = card.getStudent();
            student.getCards().remove(card);
            
            // Save the student to update the collection
            studentRepository.save(student);
            
            // Delete the card
            cardRepository.delete(card);
            
            // Force a flush to ensure the deletion is processed
            cardRepository.flush();
            
            System.out.println("Card deletion completed for ID: " + cardId);
            
            // Verify the deletion
            if (cardRepository.existsById(cardId)) {
                System.out.println("WARNING: Card still exists after deletion!");
                throw new RuntimeException("Card deletion failed - card still exists");
            }

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            System.out.println("Error during card deletion: " + e.getMessage());
            e.printStackTrace(); // Print full stack trace
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete card: " + e.getMessage()));
        }
    }

    @PostMapping("/cleanup/{studentId}")
    public ResponseEntity<?> cleanupExtraCards(@PathVariable Long studentId) {
        Student student = studentRepository.findById(studentId)
            .orElse(null);
            
        if (student == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Student not found"));
        }

        List<Card> studentCards = cardRepository.findByStudent(student);
        if (studentCards.size() <= 2) {
            return ResponseEntity.ok(Map.of("message", "No cleanup needed"));
        }

        // Sort cards by ID to keep the oldest 2 cards
        studentCards.sort((a, b) -> a.getId().compareTo(b.getId()));
        
        // Keep only the first 2 cards
        List<Card> cardsToDelete = studentCards.subList(2, studentCards.size());
        cardRepository.deleteAll(cardsToDelete);

        return ResponseEntity.ok(Map.of(
            "message", "Cleanup completed",
            "deletedCount", cardsToDelete.size()
        ));
    }

    @PostMapping("/validate-cvv")
    public ResponseEntity<?> validateCVV(@RequestBody Map<String, String> request) {
        try {
            Long cardId = Long.parseLong(request.get("cardId"));
            String cvv = request.get("cvv");

            Card card = cardRepository.findById(cardId)
                .orElse(null);

            if (card == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "Card not found"));
            }

            if (card.getCvv().equals(cvv)) {
                return ResponseEntity.ok(Map.of("success", true, "message", "CVV validated successfully"));
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "message", "Invalid CVV. Please try again."));
            }
        } catch (Exception e) {
            System.out.println("Error validating CVV: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Failed to validate CVV"));
        }
    }
} 