package com.example.demo.models;

import java.time.ZonedDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "user_logins")
public class UserLogin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "login_id")
    private Long loginId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "login_timestamp", nullable = false)
    private ZonedDateTime loginTimestamp = ZonedDateTime.now();

    @Column(name = "ip_address")
    private String ipAddress;

    @Column(name = "user_agent")
    private String userAgent;

    // Default constructor
    public UserLogin() {
    }

    // Constructor with user ID
    public UserLogin(Long userId) {
        this.userId = userId;
    }

    // Getters and setters
    public Long getLoginId() {
        return loginId;
    }

    public void setLoginId(Long loginId) {
        this.loginId = loginId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public ZonedDateTime getLoginTimestamp() {
        return loginTimestamp;
    }

    public void setLoginTimestamp(ZonedDateTime loginTimestamp) {
        this.loginTimestamp = loginTimestamp;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public void setIpAddress(String ipAddress) {
        this.ipAddress = ipAddress;
    }

    public String getUserAgent() {
        return userAgent;
    }

    public void setUserAgent(String userAgent) {
        this.userAgent = userAgent;
    }
}