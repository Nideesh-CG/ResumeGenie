package com.resumegenie.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumegenie.dto.ai.SkillGapRequest;
import com.resumegenie.entity.CareerRoadmap;
import com.resumegenie.entity.User;
import com.resumegenie.exception.ResourceNotFoundException;
import com.resumegenie.repository.CareerRoadmapRepository;
import com.resumegenie.repository.UserRepository;
import com.resumegenie.service.ai.AIServiceFacade;
import com.resumegenie.service.ai.PromptTemplates;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class SkillGapService {

    private final CareerRoadmapRepository roadmapRepository;
    private final UserRepository userRepository;
    private final AIServiceFacade aiServiceFacade;
    private final ObjectMapper objectMapper;

    @Transactional
    public CareerRoadmap analyzeSkillGap(Long userId, SkillGapRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        String currentSkills = String.join(", ", request.getCurrentSkills());

        String aiResponse = aiServiceFacade.generate(
                PromptTemplates.SKILL_GAP_SYSTEM,
                PromptTemplates.skillGapPrompt(currentSkills, request.getTargetRole())
        );

        // Parse AI response
        CareerRoadmap roadmap = parseAndBuildRoadmap(aiResponse, user, request, currentSkills);
        roadmap = roadmapRepository.save(roadmap);
        log.info("Skill gap analysis saved for userId: {}, targetRole: {}", userId, request.getTargetRole());
        return roadmap;
    }

    public Page<CareerRoadmap> getUserRoadmaps(Long userId, int page, int size) {
        return roadmapRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
    }

    public CareerRoadmap getRoadmap(Long userId, Long roadmapId) {
        CareerRoadmap roadmap = roadmapRepository.findById(roadmapId)
                .orElseThrow(() -> new ResourceNotFoundException("Career Roadmap", "id", roadmapId));
        if (!roadmap.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Career Roadmap", "id", roadmapId);
        }
        return roadmap;
    }

    private CareerRoadmap parseAndBuildRoadmap(String aiResponse, User user,
                                                SkillGapRequest request, String currentSkills) {
        try {
            String cleaned = aiResponse.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            JsonNode json = objectMapper.readTree(cleaned);

            return CareerRoadmap.builder()
                    .user(user)
                    .currentSkills(objectMapper.writeValueAsString(request.getCurrentSkills()))
                    .targetRole(request.getTargetRole())
                    .missingSkills(json.has("missingSkills") ? json.get("missingSkills").toString() : "[]")
                    .roadmap30Day(json.has("roadmap30Day") ? json.get("roadmap30Day").asText() : "")
                    .roadmap60Day(json.has("roadmap60Day") ? json.get("roadmap60Day").asText() : "")
                    .roadmap90Day(json.has("roadmap90Day") ? json.get("roadmap90Day").asText() : "")
                    .recommendations(json.has("recommendations") ? json.get("recommendations").toString() : "[]")
                    .priorityRanking(json.has("priorityRanking") ? json.get("priorityRanking").toString() : "[]")
                    .build();
        } catch (Exception e) {
            log.warn("Failed to parse skill gap response: {}", e.getMessage());
            return CareerRoadmap.builder()
                    .user(user)
                    .currentSkills(currentSkills)
                    .targetRole(request.getTargetRole())
                    .roadmap30Day(aiResponse)
                    .build();
        }
    }
}
