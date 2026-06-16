package com.resumegenie.controller;

import com.resumegenie.dto.ApiResponse;
import com.resumegenie.dto.PagedResponse;
import com.resumegenie.dto.ai.SkillGapRequest;
import com.resumegenie.entity.CareerRoadmap;
import com.resumegenie.entity.User;
import com.resumegenie.service.SkillGapService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/skill-gap")
@RequiredArgsConstructor
@Tag(name = "Skill Gap Analyzer", description = "Endpoints for identifying skill gaps and generating 30-60-90 day roadmaps")
public class SkillGapController {

    private final SkillGapService skillGapService;

    @PostMapping("/analyze")
    @Operation(summary = "Analyze skill gaps against a target role and generate a roadmap")
    public ResponseEntity<ApiResponse<CareerRoadmap>> analyzeSkillGap(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SkillGapRequest request
    ) {
        CareerRoadmap roadmap = skillGapService.analyzeSkillGap(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Skill gap analyzed and roadmap generated successfully", roadmap));
    }

    @GetMapping("/roadmaps")
    @Operation(summary = "Get current user's career roadmaps (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<CareerRoadmap>>> getUserRoadmaps(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<CareerRoadmap> pagedRoadmaps = skillGapService.getUserRoadmaps(user.getId(), page, size);
        PagedResponse<CareerRoadmap> pagedResponse = PagedResponse.<CareerRoadmap>builder()
                .content(pagedRoadmaps.getContent())
                .page(pagedRoadmaps.getNumber())
                .size(pagedRoadmaps.getSize())
                .totalElements(pagedRoadmaps.getTotalElements())
                .totalPages(pagedRoadmaps.getTotalPages())
                .last(pagedRoadmaps.isLast())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Career roadmaps retrieved successfully", pagedResponse));
    }

    @GetMapping("/roadmaps/{id}")
    @Operation(summary = "Get a detailed career roadmap by ID")
    public ResponseEntity<ApiResponse<CareerRoadmap>> getRoadmap(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        CareerRoadmap roadmap = skillGapService.getRoadmap(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Career roadmap retrieved successfully", roadmap));
    }
}
