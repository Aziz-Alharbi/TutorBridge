package com.example.demo.services;

import com.example.demo.models.Student;
import com.example.demo.repositories.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Optional<Student> findStudentById(Long id) {
        return studentRepository.findById(id);
    }

    public Student updateStudentProfile(Long studentId, Student updatedData) {
        Optional<Student> optionalStudent = studentRepository.findById(studentId);

        if (optionalStudent.isEmpty()) {
            return null;
        }

        Student student = optionalStudent.get();
        student.setFirstName(updatedData.getFirstName());
        student.setLastName(updatedData.getLastName());
        student.setDegreeProgram(updatedData.getDegreeProgram());
        student.setYearOfStudy(updatedData.getYearOfStudy());
        student.setBio(updatedData.getBio());

        return studentRepository.save(student);
    }
}


