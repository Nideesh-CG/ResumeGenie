package com.resumegenie.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumegenie.dto.ai.ATSAnalysisRequest;
import com.resumegenie.dto.ai.ATSAnalysisResponse;
import com.resumegenie.entity.ATSReport;
import com.resumegenie.entity.Resume;
import com.resumegenie.entity.User;
import com.resumegenie.exception.ResourceNotFoundException;
import com.resumegenie.repository.ATSReportRepository;
import com.resumegenie.repository.ResumeRepository;
import com.resumegenie.repository.UserRepository;
import com.resumegenie.service.ai.AIServiceFacade;
import com.resumegenie.service.ai.PromptTemplates;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class ATSService {

    private final ATSReportRepository atsReportRepository;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final AIServiceFacade aiServiceFacade;
    private final ObjectMapper objectMapper;

    @Transactional
    public ATSAnalysisResponse analyzeResume(Long userId, ATSAnalysisRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        String resumeText = request.getResumeText();

        // If resumeId provided, extract text from resume
        Resume resume = null;
        if (request.getResumeId() != null) {
            resume = resumeRepository.findById(request.getResumeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", request.getResumeId()));
            if (resumeText == null || resumeText.isBlank()) {
                resumeText = extractResumeText(resume);
            }
        }

        // Call AI for analysis
        String aiResponse = aiServiceFacade.generate(
                PromptTemplates.ATS_ANALYZER_SYSTEM,
                PromptTemplates.atsAnalysisPrompt(resumeText, request.getJobDescription())
        );

        // Parse AI response
        ATSAnalysisResponse analysisResponse = parseATSResponse(aiResponse);

        // Save report
        ATSReport report = ATSReport.builder()
                .user(user)
                .resume(resume)
                .jobTitle(request.getJobTitle())
                .companyName(request.getCompanyName())
                .jobDescription(request.getJobDescription())
                .resumeText(resumeText)
                .atsScore(analysisResponse.getAtsScore())
                .keywordMatchPercentage(analysisResponse.getKeywordMatchPercentage())
                .readabilityScore(analysisResponse.getReadabilityScore())
                .build();

        try {
            report.setMissingKeywords(objectMapper.writeValueAsString(analysisResponse.getMissingKeywords()));
            report.setMissingSkills(objectMapper.writeValueAsString(analysisResponse.getMissingSkills()));
            report.setSuggestions(objectMapper.writeValueAsString(analysisResponse.getSuggestions()));
            report.setMatchedKeywords(objectMapper.writeValueAsString(analysisResponse.getMatchedKeywords()));
        } catch (JsonProcessingException e) {
            log.error("Error serializing ATS results: {}", e.getMessage());
        }

        atsReportRepository.save(report);
        log.info("ATS report saved for userId: {}, score: {}", userId, analysisResponse.getAtsScore());

        return analysisResponse;
    }

    @Transactional(readOnly = true)
    public Page<ATSReport> getUserReports(Long userId, int page, int size) {
        return atsReportRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
    }

    @Transactional(readOnly = true)
    public ATSReport getReport(Long userId, Long reportId) {
        ATSReport report = atsReportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("ATS Report", "id", reportId));
        if (!report.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("ATS Report", "id", reportId);
        }
        return report;
    }

    private String extractResumeText(Resume resume) {
        StringBuilder sb = new StringBuilder();
        if (resume.getFullName() != null) sb.append("Name: ").append(resume.getFullName()).append("\n");
        if (resume.getProfessionalSummary() != null) sb.append("Summary: ").append(resume.getProfessionalSummary()).append("\n\n");

        if (!resume.getSkills().isEmpty()) {
            sb.append("Skills: ");
            resume.getSkills().forEach(s -> sb.append(s.getName()).append(", "));
            sb.append("\n\n");
        }
        if (!resume.getWorkExperiences().isEmpty()) {
            sb.append("Experience:\n");
            resume.getWorkExperiences().forEach(w ->
                    sb.append(w.getPosition()).append(" at ").append(w.getCompany())
                            .append(" (").append(w.getStartDate()).append(" - ").append(w.getEndDate()).append(")\n")
                            .append(w.getDescription()).append("\n"));
        }
        if (!resume.getProjects().isEmpty()) {
            sb.append("\nProjects:\n");
            resume.getProjects().forEach(p ->
                    sb.append(p.getName()).append(": ").append(p.getDescription()).append("\n")
                            .append("Technologies: ").append(p.getTechnologies()).append("\n"));
        }
        if (!resume.getEducations().isEmpty()) {
            sb.append("\nEducation:\n");
            resume.getEducations().forEach(e ->
                    sb.append(e.getDegree()).append(" in ").append(e.getFieldOfStudy())
                            .append(" from ").append(e.getInstitution()).append("\n"));
        }
        return sb.toString();
    }

    private ATSAnalysisResponse parseATSResponse(String aiResponse) {
        try {
            // Remove markdown code blocks if present
            String cleaned = aiResponse.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
            return objectMapper.readValue(cleaned, ATSAnalysisResponse.class);
        } catch (Exception e) {
            log.warn("Failed to parse AI ATS response, returning defaults: {}", e.getMessage());
            return ATSAnalysisResponse.builder()
                    .atsScore(0)
                    .keywordMatchPercentage(0.0)
                    .readabilityScore(0.0)
                    .build();
        }
    }

    public String parseFile(org.springframework.web.multipart.MultipartFile file) {
        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new IllegalArgumentException("Invalid file name");
        }
        log.info("Parsing file: {}", filename);
        String extension = filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
        try {
            switch (extension) {
                case "pdf":
                    try (PDDocument document = Loader.loadPDF(file.getBytes())) {
                        PDFTextStripper stripper = new PDFTextStripper();
                        return stripper.getText(document);
                    }
                case "docx":
                    try (XWPFDocument doc = new XWPFDocument(file.getInputStream());
                         XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                        return extractor.getText();
                    }
                case "txt":
                    return new String(file.getBytes(), java.nio.charset.StandardCharsets.UTF_8);
                default:
                    throw new IllegalArgumentException("Unsupported file type: " + extension);
            }
        } catch (Exception e) {
            log.error("Failed to parse file {}: {}", filename, e.getMessage());
            throw new RuntimeException("Failed to parse document: " + e.getMessage());
        }
    }
}
