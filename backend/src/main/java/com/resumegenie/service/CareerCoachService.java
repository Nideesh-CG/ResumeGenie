package com.resumegenie.service;

import com.resumegenie.dto.ai.CareerChatRequest;
import com.resumegenie.entity.ChatHistory;
import com.resumegenie.entity.User;
import com.resumegenie.exception.ResourceNotFoundException;
import com.resumegenie.repository.ChatHistoryRepository;
import com.resumegenie.repository.UserRepository;
import com.resumegenie.service.ai.AIServiceFacade;
import com.resumegenie.service.ai.PromptTemplates;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class CareerCoachService {

    private final ChatHistoryRepository chatHistoryRepository;
    private final UserRepository userRepository;
    private final AIServiceFacade aiServiceFacade;

    @Transactional
    public ChatHistory chat(Long userId, CareerChatRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        String sessionId = request.getSessionId();
        if (sessionId == null || sessionId.isBlank()) {
            sessionId = UUID.randomUUID().toString();
        }

        // Save user message
        ChatHistory userMsg = ChatHistory.builder()
                .user(user)
                .sessionId(sessionId)
                .role("USER")
                .message(request.getMessage())
                .build();
        chatHistoryRepository.save(userMsg);

        // Build conversation history
        List<ChatHistory> history = chatHistoryRepository
                .findByUserIdAndSessionIdOrderByCreatedAtAsc(userId, sessionId);

        List<Map<String, String>> conversationHistory = history.stream()
                .map(ch -> Map.of(
                        "role", ch.getRole().equalsIgnoreCase("USER") ? "user" : "assistant",
                        "content", ch.getMessage()
                ))
                .collect(Collectors.toList());

        // Generate AI response
        String aiResponse = aiServiceFacade.generateWithConversation(
                PromptTemplates.CAREER_COACH_SYSTEM,
                conversationHistory
        );

        // Save assistant response
        ChatHistory assistantMsg = ChatHistory.builder()
                .user(user)
                .sessionId(sessionId)
                .role("ASSISTANT")
                .message(aiResponse)
                .build();
        assistantMsg = chatHistoryRepository.save(assistantMsg);

        log.info("Career coach chat for userId: {}, sessionId: {}", userId, sessionId);
        return assistantMsg;
    }

    public List<ChatHistory> getSessionHistory(Long userId, String sessionId) {
        return chatHistoryRepository.findByUserIdAndSessionIdOrderByCreatedAtAsc(userId, sessionId);
    }

    public List<String> getUserSessions(Long userId) {
        return chatHistoryRepository.findDistinctSessionIdsByUserId(userId);
    }

    @Transactional
    public void deleteSession(Long userId, String sessionId) {
        chatHistoryRepository.deleteByUserIdAndSessionId(userId, sessionId);
        log.info("Chat session deleted for userId: {}, sessionId: {}", userId, sessionId);
    }
}
