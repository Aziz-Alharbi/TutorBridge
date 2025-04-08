package com.example.demo.services;

import com.example.demo.models.Session;
import com.example.demo.repositories.SessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SessionService {

    private final SessionRepository sessionRepository;

    @Autowired
    public SessionService(SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    public List<Session> getAllSessions() {
        return sessionRepository.findAll();
    }

    public Optional<Session> getSessionById(Long id) {
        return sessionRepository.findById(id);
    }

    public List<Session> getSessionsByStudentId(Long studentId) {
        return sessionRepository.findByStudentId(studentId);
    }

    public List<Session> getSessionsByTutorId(Long tutorId) {
        return sessionRepository.findByTutorId(tutorId);
    }

    public List<Session> getCompletedSessionsByStudentId(Long studentId) {
        return sessionRepository.findCompletedSessionsByStudentId(studentId);
    }

    public List<Session> getCompletedSessionsByTutorId(Long tutorId) {
        return sessionRepository.findCompletedSessionsByTutorId(tutorId);
    }

    public Session getCompletedSessionById(Long sessionId) {
        return sessionRepository.findCompletedSessionById(sessionId);
    }

    public Session saveSession(Session session) {
        return sessionRepository.save(session);
    }

    public Session updateSessionStatus(Long sessionId, String status) {
        Optional<Session> optionalSession = sessionRepository.findById(sessionId);
        if (optionalSession.isPresent()) {
            Session session = optionalSession.get();
            session.setStatus(status);
            return sessionRepository.save(session);
        }
        return null;
    }

    public void deleteSession(Long id) {
        sessionRepository.deleteById(id);
    }
}