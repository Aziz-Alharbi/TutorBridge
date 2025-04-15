package com.example.demo.services;

import com.example.demo.models.Student;
<<<<<<< HEAD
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
=======
import com.example.demo.repositories.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
>>>>>>> b336f607ca5f7ddb2ab9c52de0a7a1ddf5e3b15d
    }

    public Optional<Student> findStudentById(Long id) {
        return studentRepository.findById(id);
    }

<<<<<<< HEAD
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
=======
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
        student.setProfilePicture(updatedData.getProfilePicture());

        return studentRepository.save(student);
    }

    public boolean updateProfilePicture(Long studentId, String profilePicture) {
        Optional<Student> optionalStudent = studentRepository.findById(studentId);
        if (optionalStudent.isEmpty()) {
            return false;
        }

        Student student = optionalStudent.get();
        student.setProfilePicture(profilePicture);
        studentRepository.save(student);
        return true;
    }
}
>>>>>>> b336f607ca5f7ddb2ab9c52de0a7a1ddf5e3b15d
