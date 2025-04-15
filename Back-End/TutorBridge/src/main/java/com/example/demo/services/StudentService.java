package com.example.demo.services;

import com.example.demo.models.Student;
import com.example.demo.models.StudentModule;
import com.example.demo.repositories.StudentRepository;
import com.example.demo.repositories.StudentModuleRepository;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;

@Service
public class StudentService {
    private final StudentRepository studentRepository;
    private final StudentModuleRepository studentModuleRepository;

    public StudentService(StudentRepository studentRepository, StudentModuleRepository studentModuleRepository) {
        this.studentRepository = studentRepository;
        this.studentModuleRepository = studentModuleRepository;
    }

    public List<Student> getStudentsWithConfirmedBookings(Long tutorId) {
        return studentRepository.findStudentsWithConfirmedBookings(tutorId);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Optional<Student> findStudentById(Long id) {
        return studentRepository.findById(id);
    }

    public List<StudentModule> getStudentModules(Long studentId) {
        return studentModuleRepository.findByStudentId(studentId);
    }

    public StudentModule addModuleToStudent(Long studentId, StudentModule studentModule) {
        // Make sure the studentId in the path matches the one in the module
        studentModule.setStudentId(studentId);
        return studentModuleRepository.save(studentModule);
    }

    public void deleteStudentModule(Long studentId, Long moduleId) {
        studentModuleRepository.deleteByStudentIdAndId(studentId, moduleId);
    }

    public Map<String, Object> getStudentGoalsNeeds(Long studentId) {
        // This would typically fetch from a database, but for now returning an empty structure
        Map<String, Object> result = new HashMap<>();
        result.put("goals", List.of());
        result.put("needs", List.of());
        return result;
    }
}