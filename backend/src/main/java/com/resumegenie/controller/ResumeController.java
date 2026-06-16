package com.resumegenie.controller;

import com.resumegenie.dto.ApiResponse;
import com.resumegenie.dto.PagedResponse;
import com.resumegenie.dto.resume.ResumeRequest;
import com.resumegenie.dto.resume.ResumeResponse;
import com.resumegenie.entity.User;
import com.resumegenie.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/resumes")
@RequiredArgsConstructor
@Tag(name = "Resumes", description = "Endpoints for managing user resumes")
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping
    @Operation(summary = "Create a new resume")
    public ResponseEntity<ApiResponse<ResumeResponse>> createResume(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ResumeRequest request
    ) {
        ResumeResponse response = resumeService.createResume(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Resume created successfully", response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing resume")
    public ResponseEntity<ApiResponse<ResumeResponse>> updateResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody ResumeRequest request
    ) {
        ResumeResponse response = resumeService.updateResume(user.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Resume updated successfully", response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a resume by ID")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        ResumeResponse response = resumeService.getResume(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Resume retrieved successfully", response));
    }

    @GetMapping
    @Operation(summary = "Get a paginated list of current user's resumes")
    public ResponseEntity<ApiResponse<PagedResponse<ResumeResponse>>> getUserResumes(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status
    ) {
        Page<ResumeResponse> pagedResumes = resumeService.getUserResumes(user.getId(), page, size, status);
        PagedResponse<ResumeResponse> pagedResponse = PagedResponse.<ResumeResponse>builder()
                .content(pagedResumes.getContent())
                .page(pagedResumes.getNumber())
                .size(pagedResumes.getSize())
                .totalElements(pagedResumes.getTotalElements())
                .totalPages(pagedResumes.getTotalPages())
                .last(pagedResumes.isLast())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Resumes retrieved successfully", pagedResponse));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a resume by ID")
    public ResponseEntity<ApiResponse<Void>> deleteResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        resumeService.deleteResume(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully"));
    }
}
