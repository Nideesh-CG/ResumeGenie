package com.resumegenie.controller;

import com.resumegenie.dto.ApiResponse;
import com.resumegenie.dto.PagedResponse;
import com.resumegenie.dto.ai.CoverLetterRequest;
import com.resumegenie.entity.CoverLetter;
import com.resumegenie.entity.User;
import com.resumegenie.service.CoverLetterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/cover-letters")
@RequiredArgsConstructor
@Tag(name = "Cover Letters", description = "Endpoints for generating and managing cover letters")
public class CoverLetterController {

    private final CoverLetterService coverLetterService;

    @PostMapping("/generate")
    @Operation(summary = "Generate a new cover letter using AI")
    public ResponseEntity<ApiResponse<CoverLetter>> generateCoverLetter(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CoverLetterRequest request
    ) {
        CoverLetter coverLetter = coverLetterService.generateCoverLetter(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Cover letter generated successfully", coverLetter));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing cover letter's content")
    public ResponseEntity<ApiResponse<CoverLetter>> updateCoverLetter(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String content = body.get("content");
        CoverLetter coverLetter = coverLetterService.updateCoverLetter(user.getId(), id, content);
        return ResponseEntity.ok(ApiResponse.success("Cover letter updated successfully", coverLetter));
    }

    @GetMapping
    @Operation(summary = "Get current user's cover letters (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<CoverLetter>>> getUserCoverLetters(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<CoverLetter> pagedLetters = coverLetterService.getUserCoverLetters(user.getId(), page, size);
        PagedResponse<CoverLetter> pagedResponse = PagedResponse.<CoverLetter>builder()
                .content(pagedLetters.getContent())
                .page(pagedLetters.getNumber())
                .size(pagedLetters.getSize())
                .totalElements(pagedLetters.getTotalElements())
                .totalPages(pagedLetters.getTotalPages())
                .last(pagedLetters.isLast())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Cover letters retrieved successfully", pagedResponse));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a detailed cover letter by ID")
    public ResponseEntity<ApiResponse<CoverLetter>> getCoverLetter(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        CoverLetter coverLetter = coverLetterService.getCoverLetter(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Cover letter retrieved successfully", coverLetter));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a cover letter by ID")
    public ResponseEntity<ApiResponse<Void>> deleteCoverLetter(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        coverLetterService.deleteCoverLetter(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Cover letter deleted successfully"));
    }
}
