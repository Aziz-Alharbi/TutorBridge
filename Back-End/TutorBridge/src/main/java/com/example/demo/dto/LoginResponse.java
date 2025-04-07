package com.example.demo.dto;

public class LoginResponse {
    private String message;
    private boolean success;
    private String role;
    private Long id;

    public LoginResponse() {
    }

    public LoginResponse(String message, boolean success, String role, Long id) {
        this.message = message;
        this.success = success;
        this.role = role;
        this.id = id;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }
}
