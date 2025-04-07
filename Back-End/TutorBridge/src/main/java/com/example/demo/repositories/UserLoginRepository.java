package com.example.demo.repositories;

import com.example.demo.models.UserLogin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.ZonedDateTime;
import java.util.List;

@Repository
public interface UserLoginRepository extends JpaRepository<UserLogin, Long> {

    // Count logins for a user
    long countByUserId(Long userId);

    // Count logins for a user within a date range
    long countByUserIdAndLoginTimestampBetween(
            Long userId, ZonedDateTime startDate, ZonedDateTime endDate);

    // Get daily login counts for a specific week
    @Query(value = "SELECT DATE(login_timestamp) as login_date, COUNT(*) as count " +
            "FROM user_logins " +
            "WHERE user_id = :userId " +
            "AND login_timestamp BETWEEN :startDate AND :endDate " +
            "GROUP BY DATE(login_timestamp) " +
            "ORDER BY login_date", nativeQuery = true)
    List<Object[]> getDailyLoginCounts(
            @Param("userId") Long userId,
            @Param("startDate") ZonedDateTime startDate,
            @Param("endDate") ZonedDateTime endDate);
}