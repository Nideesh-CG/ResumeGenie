package com.resumegenie.controller;

import com.resumegenie.entity.User;
import com.resumegenie.entity.enums.TemplateType;
import com.resumegenie.service.PdfExportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/export")
@RequiredArgsConstructor
@Tag(name = "PDF Export", description = "Endpoints for exporting resumes as PDF files")
@SuppressWarnings("null")
public class PdfExportController {

    private final PdfExportService pdfExportService;

    @GetMapping("/pdf/{resumeId}")
    @Operation(summary = "Export resume to PDF format")
    public ResponseEntity<byte[]> exportPdf(
            @AuthenticationPrincipal User user,
            @PathVariable Long resumeId,
            @RequestParam(defaultValue = "ATS_FRIENDLY") String template
    ) {
        log.info("PDF export request received for resumeId: {}", resumeId);
        TemplateType templateType;
        try {
            templateType = TemplateType.valueOf(template.toUpperCase());
        } catch (IllegalArgumentException e) {
            templateType = TemplateType.ATS_FRIENDLY;
        }

        byte[] pdfBytes = pdfExportService.generatePdf(user.getId(), resumeId, templateType);

        log.info("PDF file successfully generated and returned for resumeId: {}", resumeId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"resume-" + resumeId + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}
