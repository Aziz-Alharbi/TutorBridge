package com.example.demo.controllers;

import com.example.demo.models.UserLogin;
import com.example.demo.services.UserLoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/logins")
public class UserLoginController {

    @Autowired
    private UserLoginService userLoginService;

    // Record a login
    @PostMapping("/record")
    public ResponseEntity<?> recordLogin(@RequestParam Long userId) {
        try {
            UserLogin login = userLoginService.recordLogin(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("loginId", login.getLoginId());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    // Get login statistics for a user
    @GetMapping("/stats/user/{userId}")
    public ResponseEntity<?> getUserLoginStats(@PathVariable Long userId) {
        try {
            Map<String, Object> stats = userLoginService.getWeeklyLoginStats(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("userId", userId);
            response.put("stats", stats);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    // Get total login count for a user
    @GetMapping("/count/user/{userId}")
    public ResponseEntity<?> getUserLoginCount(@PathVariable Long userId) {
        try {
            long count = userLoginService.getTotalLoginCount(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("userId", userId);
            response.put("totalLogins", count);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}