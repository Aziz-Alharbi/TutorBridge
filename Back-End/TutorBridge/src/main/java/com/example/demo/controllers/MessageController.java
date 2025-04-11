package com.example.demo.controllers;

import com.example.demo.models.Message;
import com.example.demo.repositories.MessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")
public class MessageController {

    @Autowired
    private MessageRepository messageRepository;

    @PostMapping
    public Message sendMessage(@RequestBody Message message) {
        System.out.println("🟡 Received message from frontend:");
        System.out.println("Sender ID: " + message.getSenderId());
        System.out.println("Receiver ID: " + message.getReceiverId());
        System.out.println("Content: " + message.getContent());

        Message saved = messageRepository.save(message);

        System.out.println("🟢 Message saved with ID: " + saved.getId());
        return saved;
    }

    @GetMapping
    public List<Message> getMessages(@RequestParam Long userId) {
        return messageRepository.findBySenderIdOrReceiverId(userId, userId);
    }
}
