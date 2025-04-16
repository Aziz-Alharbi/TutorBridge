package com.example.demo.repositories;

import com.example.demo.models.StudentModule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentModuleRepository extends JpaRepository<StudentModule, Long> {
    List<StudentModule> findByStudentId(Long studentId);
    Optional<StudentModule> findByStudentIdAndModuleId(Long studentId, Long moduleId);
    void deleteByStudentIdAndId(Long studentId, Long id);
}