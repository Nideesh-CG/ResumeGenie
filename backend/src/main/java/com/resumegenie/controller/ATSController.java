package com.resumegenie.controller;

import com.resumegenie.dto.ApiResponse;
import com.resumegenie.dto.PagedResponse;
import com.resumegenie.dto.ai.ATSAnalysisRequest;
import com.resumegenie.dto.ai.ATSAnalysisResponse;
import com.resumegenie.entity.ATSReport;
import com.resumegenie.entity.User;
import com.resumegenie.service.ATSService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ats")
@RequiredArgsConstructor
@Tag(name = "ATS Analyzer", description = "Endpoints for analyzing resumes against job descriptions and retrieving reports")
public class ATSController {

    private final ATSService atsService;

    @PostMapping("/analyze")
    @Operation(summary = "Analyze resume against a job description")
    public ResponseEntity<ApiResponse<ATSAnalysisResponse>> analyzeResume(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ATSAnalysisRequest request
    ) {
        ATSAnalysisResponse response = atsService.analyzeResume(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Resume analyzed successfully against the job description", response));
    }

    @GetMapping("/reports")
    @Operation(summary = "Get current user's ATS reports (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<ATSReport>>> getUserReports(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<ATSReport> pagedReports = atsService.getUserReports(user.getId(), page, size);
        PagedResponse<ATSReport> pagedResponse = PagedResponse.<ATSReport>builder()
                .content(pagedReports.getContent())
                .page(pagedReports.getNumber())
                .size(pagedReports.getSize())
                .totalElements(pagedReports.getTotalElements())
                .totalPages(pagedReports.getTotalPages())
                .last(pagedReports.isLast())
                .build();
        return ResponseEntity.ok(ApiResponse.success("ATS reports retrieved successfully", pagedResponse));
    }

    @GetMapping("/reports/{id}")
    @Operation(summary = "Get a detailed ATS report by ID")
    public ResponseEntity<ApiResponse<ATSReport>> getReport(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        ATSReport report = atsService.getReport(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("ATS report retrieved successfully", report));
    }

    @PostMapping(value = "/parse-file", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Parse a resume or job description document (PDF, DOCX, TXT) to text")
    public ResponseEntity<ApiResponse<String>> parseFile(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file
    ) {
        String text = atsService.parseFile(file);
        return ResponseEntity.ok(ApiResponse.success("File parsed successfully", text));
    }
}
