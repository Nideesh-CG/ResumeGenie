package com.resumegenie.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumegenie.dto.ai.InterviewPrepRequest;
import com.resumegenie.entity.InterviewQuestion;
import com.resumegenie.entity.InterviewSession;
import com.resumegenie.entity.User;
import com.resumegenie.exception.ResourceNotFoundException;
import com.resumegenie.repository.InterviewSessionRepository;
import com.resumegenie.repository.UserRepository;
import com.resumegenie.service.ai.AIServiceFacade;
import com.resumegenie.service.ai.PromptTemplates;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class InterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final AIServiceFacade aiServiceFacade;
    private final ObjectMapper objectMapper;

    @Transactional
    public InterviewSession generateQuestions(Long userId, InterviewPrepRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        String difficulty = request.getDifficulty() != null ? request.getDifficulty() : "MEDIUM";
        int count = request.getQuestionCount() != null ? request.getQuestionCount() : 10;

        String aiResponse = aiServiceFacade.generate(
                PromptTemplates.INTERVIEW_PREP_SYSTEM,
                PromptTemplates.interviewPrepPrompt(request.getTargetRole(), difficulty, count)
        );

        InterviewSession session = InterviewSession.builder()
                .user(user)
                .targetRole(request.getTargetRole())
                .difficulty(difficulty)
                .questions(new ArrayList<>())
                .build();

        parseAndAddQuestions(aiResponse, session);
        session = sessionRepository.save(session);
        log.info("Interview session created for userId: {}, questions: {}", userId, session.getQuestions().size());
        return session;
    }

    @Transactional(readOnly = true)
    public Page<InterviewSession> getUserSessions(Long userId, int page, int size) {
        Page<InterviewSession> sessions = sessionRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
        sessions.getContent().forEach(session -> {
            if (session.getQuestions() != null) {
                session.getQuestions().size();
            }
        });
        return sessions;
    }

    @Transactional(readOnly = true)
    public InterviewSession getSession(Long userId, Long sessionId) {
        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview Session", "id", sessionId));
        if (!session.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Interview Session", "id", sessionId);
        }
        if (session.getQuestions() != null) {
            session.getQuestions().size();
        }
        return session;
    }

    private void parseAndAddQuestions(String aiResponse, InterviewSession session) {
        try {
            String cleaned = aiResponse.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            JsonNode json = objectMapper.readTree(cleaned);
            JsonNode questionsNode = json.get("questions");

            if (questionsNode != null && questionsNode.isArray()) {
                for (JsonNode q : questionsNode) {
                    InterviewQuestion question = InterviewQuestion.builder()
                            .session(session)
                            .category(q.has("category") ? q.get("category").asText() : "TECHNICAL")
                            .question(q.has("question") ? q.get("question").asText() : "")
                            .answer(q.has("answer") ? q.get("answer").asText() : "")
                            .explanation(q.has("explanation") ? q.get("explanation").asText() : "")
                            .difficulty(q.has("difficulty") ? q.get("difficulty").asText() : session.getDifficulty())
                            .build();
                    session.getQuestions().add(question);
                }
            }
        } catch (Exception e) {
            log.warn("Failed to parse interview questions: {}", e.getMessage());
        }
    }
}
