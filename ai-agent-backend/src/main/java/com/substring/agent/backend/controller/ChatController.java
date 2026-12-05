package com.substring.agent.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.substring.agent.backend.service.ChatServices;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    public record ChatRequest(String message) {
    }

    public record ChatResponse(String reply) {
    }

    private final ChatServices chatService;

    public ChatController(ChatServices chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(
            @RequestHeader("Conversation-Id") String conversationId,
            @RequestBody ChatRequest request) {

        if (request == null || request.message() == null || request.message().isBlank()) {
            throw new IllegalArgumentException("Message is required.");
        }
        return ResponseEntity.ok(new ChatResponse(chatService.chat(request.message(), conversationId)));
    }
}
