package com.example.demo.models;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "subscriptions")
public class Subscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "subscriptions_id")
    private Long subscriptionsId;

    @Column(name = "student_id")
    private Long studentId;

    @Column(name = "id")
    private Long tutorId;

    @Column(length = 20)
    private String status;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "renewal_date")
    private LocalDate renewalDate;

    @Column(name = "plan_name", length = 50)
    private String planName;

    public Subscription() {
    }

    public Long getSubscriptionsId() { return subscriptionsId; }

    public void setSubscriptionsId(Long subscriptionsId) { this.subscriptionsId = subscriptionsId; }

    public Long getStudentId() { return studentId; }

    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getTutorId() { return tutorId; }

    public void setTutorId(Long tutorId) { this.tutorId = tutorId; }

    public String getStatus() { return status; }

    public void setStatus(String status) { this.status = status; }

    public LocalDate getStartDate() { return startDate; }

    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }

    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public LocalDate getRenewalDate() { return renewalDate; }

    public void setRenewalDate(LocalDate renewalDate) { this.renewalDate = renewalDate; }

    public String getPlanName() { return planName; }

    public void setPlanName(String planName) { this.planName = planName; }
}
