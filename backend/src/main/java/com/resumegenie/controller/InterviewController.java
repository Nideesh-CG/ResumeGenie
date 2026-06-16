package com.resumegenie.controller;

import com.resumegenie.dto.ApiResponse;
import com.resumegenie.dto.PagedResponse;
import com.resumegenie.dto.ai.InterviewPrepRequest;
import com.resumegenie.entity.InterviewSession;
import com.resumegenie.entity.User;
import com.resumegenie.service.InterviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/interviews")
@RequiredArgsConstructor
@Tag(name = "Interview Prep", description = "Endpoints for generating mock interview questions and sessions")
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/sessions")
    @Operation(summary = "Generate interview questions and start a session")
    public ResponseEntity<ApiResponse<InterviewSession>> startSession(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody InterviewPrepRequest request
    ) {
        InterviewSession session = interviewService.generateQuestions(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Interview session created successfully", session));
    }

    @GetMapping("/sessions")
    @Operation(summary = "Get user's past interview sessions (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<InterviewSession>>> getUserSessions(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<InterviewSession> pagedSessions = interviewService.getUserSessions(user.getId(), page, size);
        PagedResponse<InterviewSession> pagedResponse = PagedResponse.<InterviewSession>builder()
                .content(pagedSessions.getContent())
                .page(pagedSessions.getNumber())
                .size(pagedSessions.getSize())
                .totalElements(pagedSessions.getTotalElements())
                .totalPages(pagedSessions.getTotalPages())
                .last(pagedSessions.isLast())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Interview sessions retrieved successfully", pagedResponse));
    }

    @GetMapping("/sessions/{id}")
    @Operation(summary = "Get detailed interview session by ID (including questions)")
    public ResponseEntity<ApiResponse<InterviewSession>> getSession(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        InterviewSession session = interviewService.getSession(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Interview session retrieved successfully", session));
    }
}
