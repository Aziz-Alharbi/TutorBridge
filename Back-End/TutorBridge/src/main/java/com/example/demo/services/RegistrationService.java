package com.example.demo.services;

import com.example.demo.dto.RegistrationRequest;
import com.example.demo.dto.RegistrationResponse;
import com.example.demo.models.Student;
import com.example.demo.models.Tutor;
import com.example.demo.repositories.StudentRepository;
import com.example.demo.repositories.TutorRepository;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Getter
@Setter
public class RegistrationService {

    private final StudentRepository studentRepository;
    private final TutorRepository tutorRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public RegistrationService(
            StudentRepository studentRepository,
            TutorRepository tutorRepository,
            PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.tutorRepository = tutorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public RegistrationResponse registerUser(RegistrationRequest request) {
        // Check if email already exists in either repository
        if (studentRepository.existsByEmail(request.getEmail()) ||
                tutorRepository.existsByEmail(request.getEmail())) {
            return new RegistrationResponse("Email is already registered", false);
        }

        // Hash the password
        String hashedPassword = passwordEncoder.encode(request.getPassword());

        if ("student".equalsIgnoreCase(request.getRole())) {
            Student student = new Student(
                    request.getFirstName(),
                    request.getLastName(),
                    request.getEmail(),
                    hashedPassword
            );
            studentRepository.save(student);
            return new RegistrationResponse("Student registered successfully!", true);
        } else if ("tutor".equalsIgnoreCase(request.getRole())) {
            Tutor tutor = new Tutor();
            tutor.setFirstName(request.getFirstName());
            tutor.setLastName(request.getLastName());
            tutor.setEmail(request.getEmail());
            tutor.setPassword(hashedPassword);

            tutorRepository.save(tutor);
            return new RegistrationResponse("Tutor registered successfully! Awaiting verification.", true);
        } else {
            return new RegistrationResponse("Invalid role", false);
        }
    }
}