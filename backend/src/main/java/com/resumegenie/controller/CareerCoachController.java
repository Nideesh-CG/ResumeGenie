package com.resumegenie.controller;

import com.resumegenie.dto.ApiResponse;
import com.resumegenie.dto.ai.CareerChatRequest;
import com.resumegenie.entity.ChatHistory;
import com.resumegenie.entity.User;
import com.resumegenie.service.CareerCoachService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/career-coach")
@RequiredArgsConstructor
@Tag(name = "Career Coach", description = "Endpoints for interacting with the AI career coach chatbot")
public class CareerCoachController {

    private final CareerCoachService careerCoachService;

    @PostMapping("/chat")
    @Operation(summary = "Send a message to the AI career coach")
    public ResponseEntity<ApiResponse<ChatHistory>> chat(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CareerChatRequest request
    ) {
        ChatHistory response = careerCoachService.chat(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Message processed successfully", response));
    }

    @GetMapping("/history")
    @Operation(summary = "Get list of distinct chat session IDs for the user")
    public ResponseEntity<ApiResponse<List<String>>> getUserSessions(@AuthenticationPrincipal User user) {
        List<String> sessions = careerCoachService.getUserSessions(user.getId());
        return ResponseEntity.ok(ApiResponse.success("Chat sessions retrieved successfully", sessions));
    }

    @GetMapping("/history/{sessionId}")
    @Operation(summary = "Get chat history messages for a specific session ID")
    public ResponseEntity<ApiResponse<List<ChatHistory>>> getSessionHistory(
            @AuthenticationPrincipal User user,
            @PathVariable String sessionId
    ) {
        List<ChatHistory> history = careerCoachService.getSessionHistory(user.getId(), sessionId);
        return ResponseEntity.ok(ApiResponse.success("Session chat history retrieved successfully", history));
    }

    @DeleteMapping("/history/{sessionId}")
    @Operation(summary = "Delete chat history for a specific session ID")
    public ResponseEntity<ApiResponse<Void>> deleteSession(
            @AuthenticationPrincipal User user,
            @PathVariable String sessionId
    ) {
        careerCoachService.deleteSession(user.getId(), sessionId);
        return ResponseEntity.ok(ApiResponse.success("Chat session deleted successfully"));
    }
}
