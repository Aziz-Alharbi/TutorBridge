package com.example.demo.services;

import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.LoginResponse;
import com.example.demo.models.Student;
import com.example.demo.models.Tutor;
import com.example.demo.repositories.StudentRepository;
import com.example.demo.repositories.TutorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class LoginService {

    private final StudentRepository studentRepository;
    private final TutorRepository tutorRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public LoginService(StudentRepository studentRepository,
                        TutorRepository tutorRepository,
                        PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.tutorRepository = tutorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResponse loginUser(LoginRequest request) {
        // Try student
        Optional<Student> studentOpt = studentRepository.findByEmail(request.getEmail());
        if (studentOpt.isPresent() &&
                passwordEncoder.matches(request.getPassword(), studentOpt.get().getPassword())) {
            Student student = studentOpt.get();
            return new LoginResponse("Student login successful", true, "student", student.getId());
        }

        // Try tutor
        Optional<Tutor> tutorOpt = tutorRepository.findByEmail(request.getEmail());
        if (tutorOpt.isPresent() &&
                passwordEncoder.matches(request.getPassword(), tutorOpt.get().getPassword())) {
            Tutor tutor = tutorOpt.get();
            return new LoginResponse("Tutor login successful", true, "tutor", tutor.getTutorId());

        }

        // Login failed
        return new LoginResponse("Invalid email or password", false, null, null);
    }

}
