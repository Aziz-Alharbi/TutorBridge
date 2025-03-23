package com.example.studentprogresstracker.repository;

import com.example.studentprogresstracker.model.StudentModule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentModuleRepository extends JpaRepository<StudentModule, Long> {
    List<StudentModule> findByStudentId(Long studentId);
}
