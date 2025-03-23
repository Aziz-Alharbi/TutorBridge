package com.example.studentprogresstracker.service;

import com.example.studentprogresstracker.model.GoalNeed;
import com.example.studentprogresstracker.model.StudentGoalNeed;
import com.example.studentprogresstracker.repository.GoalNeedRepository;
import com.example.studentprogresstracker.repository.StudentGoalNeedRepository;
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
        return studentGoalNeedRepository.findByStudentId(studentId);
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
            StudentGoalNeed studentGoalNeed = new StudentGoalNeed(studentId, goalNeed, customComment);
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