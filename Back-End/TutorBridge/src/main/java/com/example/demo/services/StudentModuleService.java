package com.example.demo.services;

import com.example.demo.models.StudentModule;
import com.example.demo.repositories.StudentModuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class StudentModuleService {
    private final StudentModuleRepository studentModuleRepository;

    @Autowired
    public StudentModuleService(StudentModuleRepository studentModuleRepository) {
        this.studentModuleRepository = studentModuleRepository;
    }

    public List<StudentModule> getStudentModules(Long studentId) {
        return studentModuleRepository.findByStudentId(studentId);
    }

    public Optional<StudentModule> getStudentModuleById(Long id) {
        return studentModuleRepository.findById(id);
    }

    public Optional<StudentModule> getStudentModuleByStudentAndModuleId(Long studentId, Long moduleId) {
        return studentModuleRepository.findByStudentIdAndModuleId(studentId, moduleId);
    }

    public StudentModule saveStudentModule(StudentModule studentModule) {
        return studentModuleRepository.save(studentModule);
    }

    public void deleteStudentModule(Long id) {
        studentModuleRepository.deleteById(id);
    }
}