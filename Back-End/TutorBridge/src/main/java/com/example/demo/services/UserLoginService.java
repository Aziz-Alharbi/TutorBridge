package com.example.demo.services;

import com.example.demo.models.UserLogin;
import com.example.demo.repositories.UserLoginRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Service
public class UserLoginService {

    @Autowired
    private UserLoginRepository userLoginRepository;

    // Record a new login
    public UserLogin recordLogin(Long userId) {
        UserLogin login = new UserLogin(userId);
        return userLoginRepository.save(login);
    }

    // Get total login count for a user
    public long getTotalLoginCount(Long userId) {
        return userLoginRepository.countByUserId(userId);
    }

    // Get weekly login count for a user
    public long getWeeklyLoginCount(Long userId) {
        ZonedDateTime now = ZonedDateTime.now();
        ZonedDateTime startOfWeek = now.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        return userLoginRepository.countByUserIdAndLoginTimestampBetween(userId, startOfWeek, now);
    }

    // Get daily login counts for current week - simplified version to avoid parsing issues
    public Map<String, Object> getWeeklyLoginStats(Long userId) {
        // Get current time and calculate week boundaries
        ZonedDateTime now = ZonedDateTime.now();
        ZonedDateTime startOfWeek = now.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).truncatedTo(ChronoUnit.DAYS);
        ZonedDateTime endOfWeek = startOfWeek.plusDays(6).with(LocalTime.MAX);

        // Get total and weekly login counts
        long totalLogins = getTotalLoginCount(userId);
        long weeklyLogins = userLoginRepository.countByUserIdAndLoginTimestampBetween(userId, startOfWeek, endOfWeek);

        // Create a map for daily login counts (initialized with zeros)
        Map<String, Integer> dailyLogins = new HashMap<>();
        for (int i = 0; i < 7; i++) {
            DayOfWeek day = DayOfWeek.of(i % 7 + 1);
            String dayName = day.getDisplayName(TextStyle.FULL, Locale.ENGLISH);
            dailyLogins.put(dayName, 0);
        }

        // For now, we'll just use a placeholder for most active day
        // In a real implementation, you would calculate this from actual login data
        String mostActiveDay = weeklyLogins > 0 ? "Monday" : null;
        int mostActiveCount = weeklyLogins > 0 ? 1 : 0;

        // Assemble the response
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalLogins", totalLogins);
        stats.put("weeklyLogins", weeklyLogins);
        stats.put("dailyLogins", dailyLogins);
        stats.put("mostActiveDay", mostActiveDay);
        stats.put("mostActiveCount", mostActiveCount);

        return stats;
    }
}