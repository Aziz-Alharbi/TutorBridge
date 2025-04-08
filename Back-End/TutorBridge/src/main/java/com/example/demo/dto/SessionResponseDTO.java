package com.example.demo.dto;
import com.example.demo.models.Session;
import com.example.demo.models.Tutor;

import java.time.LocalDateTime;

public class SessionResponseDTO {
    private Long id;
    private Long tutorId;
    private String tutorName;
    private Long studentId;
    private String studentName;  // Added for student name
    private LocalDateTime sessionDate;
    private Integer durationMinutes;
    private String status;
    private String notes;
    private Boolean isRated;
    private Integer rating;
    private Long bookingId;  // Added for booking reference

    // Constructors
    public SessionResponseDTO() {}

    public static SessionResponseDTO fromSession(Session session, Tutor tutor, Boolean isRated) {
        return fromSession(session, tutor, isRated, null);
    }

    public static SessionResponseDTO fromSession(Session session, Tutor tutor, Boolean isRated, Integer rating) {
        SessionResponseDTO dto = new SessionResponseDTO();
        dto.setId(session.getId());
        dto.setTutorId(session.getTutorId());
        dto.setStudentId(session.getStudentId());
        dto.setBookingId(session.getBookingId());

        if (tutor != null) {
            dto.setTutorName(tutor.getFirstName() + " " + tutor.getLastName());
        }

        dto.setSessionDate(session.getSessionDate());
        dto.setDurationMinutes(session.getDurationMinutes());
        dto.setStatus(session.getStatus());
        dto.setNotes(session.getNotes());
        dto.setIsRated(isRated);
        dto.setRating(rating);

        return dto;
    }

    // Complete getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTutorId() {
        return tutorId;
    }

    public void setTutorId(Long tutorId) {
        this.tutorId = tutorId;
    }

    public String getTutorName() {
        return tutorName;
    }

    public void setTutorName(String tutorName) {
        this.tutorName = tutorName;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public LocalDateTime getSessionDate() {
        return sessionDate;
    }

    public void setSessionDate(LocalDateTime sessionDate) {
        this.sessionDate = sessionDate;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Boolean getIsRated() {
        return isRated;
    }

    public void setIsRated(Boolean isRated) {
        this.isRated = isRated;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }
}