package com.example.demo.services;

import com.example.demo.models.GoalNeed;
import com.example.demo.models.StudentGoalNeed;
import com.example.demo.repositories.GoalNeedRepository;
import com.example.demo.repositories.StudentGoalNeedRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class StudentGoalNeedService {
    private final StudentGoalNeedRepository studentGoalNeedRepository;
    private final GoalNeedRepository goalNeedRepository;

    @Autowired
    public StudentGoalNeedService(StudentGoalNeedRepository studentGoalNeedRepository,
                                  GoalNeedRepository goalNeedRepository) {
        this.studentGoalNeedRepository = studentGoalNeedRepository;
        this.goalNeedRepository = goalNeedRepository;
    }

    public List<StudentGoalNeed> getStudentGoalsNeeds(Long studentId) {
        List<StudentGoalNeed> results = studentGoalNeedRepository.findByStudentId(studentId);
        System.out.println("Found " + results.size() + " goals/needs for student " + studentId);
        for (StudentGoalNeed result : results) {
            System.out.println("Goal/Need: " + result.toString());
            if (result.getGoalNeed() != null) {
                System.out.println("Associated GoalNeed: " + result.getGoalNeed().toString());
            } else {
                System.out.println("No associated GoalNeed found!");
            }
        }
        return results;
    }

    public Optional<StudentGoalNeed> getStudentGoalNeedById(Long id) {
        return studentGoalNeedRepository.findById(id);
    }

    public StudentGoalNeed saveStudentGoalNeed(StudentGoalNeed studentGoalNeed) {
        return studentGoalNeedRepository.save(studentGoalNeed);
    }

    @Transactional
    public StudentGoalNeed addStudentGoalNeed(Long studentId, Long goalNeedId, String customComment) {
        Optional<GoalNeed> goalNeedOpt = goalNeedRepository.findById(goalNeedId);
        if (goalNeedOpt.isPresent()) {
            GoalNeed goalNeed = goalNeedOpt.get();
            System.out.println("here is the goal need");
            System.out.println(goalNeed);
            StudentGoalNeed studentGoalNeed = new StudentGoalNeed(studentId, goalNeed, customComment , goalNeed.getType());
            return studentGoalNeedRepository.save(studentGoalNeed);
        } else {
            throw new RuntimeException("Goal/Need not found with id: " + goalNeedId);
        }
    }

    @Transactional
    public void deleteStudentGoalNeed(Long id) {
        studentGoalNeedRepository.deleteById(id);
    }

    @Transactional
    public void deleteAllStudentGoalsNeeds(Long studentId) {
        studentGoalNeedRepository.deleteByStudentId(studentId);
    }

    @Transactional
    public void deleteStudentGoalNeedByIds(Long studentId, Long goalNeedId) {
        studentGoalNeedRepository.deleteByStudentIdAndGoalNeedId(studentId, goalNeedId);
    }
}