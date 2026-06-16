package com.resumegenie.service;

import com.resumegenie.dto.ai.CoverLetterRequest;
import com.resumegenie.entity.CoverLetter;
import com.resumegenie.entity.Resume;
import com.resumegenie.entity.User;
import com.resumegenie.exception.ResourceNotFoundException;
import com.resumegenie.repository.CoverLetterRepository;
import com.resumegenie.repository.ResumeRepository;
import com.resumegenie.repository.UserRepository;
import com.resumegenie.service.ai.AIServiceFacade;
import com.resumegenie.service.ai.PromptTemplates;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class CoverLetterService {

    private final CoverLetterRepository coverLetterRepository;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final AIServiceFacade aiServiceFacade;

    @Transactional
    public CoverLetter generateCoverLetter(Long userId, CoverLetterRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        String resumeData = "Not provided";
        Resume resume = null;

        if (request.getResumeId() != null) {
            resume = resumeRepository.findById(request.getResumeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", request.getResumeId()));
            resumeData = buildResumeDataString(resume);
        }

        String content = aiServiceFacade.generate(
                PromptTemplates.COVER_LETTER_SYSTEM,
                PromptTemplates.coverLetterPrompt(
                        request.getCompanyName(),
                        request.getJobTitle(),
                        resumeData,
                        request.getJobDescription()
                )
        );

        CoverLetter coverLetter = CoverLetter.builder()
                .user(user)
                .resume(resume)
                .companyName(request.getCompanyName())
                .jobTitle(request.getJobTitle())
                .content(content)
                .build();

        coverLetter = coverLetterRepository.save(coverLetter);
        log.info("Cover letter generated for userId: {}, company: {}", userId, request.getCompanyName());
        return coverLetter;
    }

    @Transactional
    public CoverLetter updateCoverLetter(Long userId, Long coverletterId, String content) {
        CoverLetter cl = coverLetterRepository.findById(coverletterId)
                .orElseThrow(() -> new ResourceNotFoundException("Cover Letter", "id", coverletterId));
        if (!cl.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Cover Letter", "id", coverletterId);
        }
        cl.setContent(content);
        cl.setUpdatedAt(LocalDateTime.now());
        return coverLetterRepository.save(cl);
    }

    public Page<CoverLetter> getUserCoverLetters(Long userId, int page, int size) {
        return coverLetterRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
    }

    public CoverLetter getCoverLetter(Long userId, Long id) {
        CoverLetter cl = coverLetterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cover Letter", "id", id));
        if (!cl.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Cover Letter", "id", id);
        }
        return cl;
    }

    @Transactional
    public void deleteCoverLetter(Long userId, Long id) {
        CoverLetter cl = coverLetterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cover Letter", "id", id));
        if (!cl.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Cover Letter", "id", id);
        }
        coverLetterRepository.delete(cl);
    }

    private String buildResumeDataString(Resume resume) {
        StringBuilder sb = new StringBuilder();
        if (resume.getFullName() != null) sb.append("Name: ").append(resume.getFullName()).append("\n");
        if (resume.getProfessionalSummary() != null) sb.append("Summary: ").append(resume.getProfessionalSummary()).append("\n");
        resume.getSkills().forEach(s -> sb.append("Skill: ").append(s.getName()).append("\n"));
        resume.getWorkExperiences().forEach(w ->
                sb.append("Experience: ").append(w.getPosition()).append(" at ").append(w.getCompany()).append("\n"));
        resume.getProjects().forEach(p ->
                sb.append("Project: ").append(p.getName()).append(" - ").append(p.getDescription()).append("\n"));
        resume.getEducations().forEach(e ->
                sb.append("Education: ").append(e.getDegree()).append(" from ").append(e.getInstitution()).append("\n"));
        return sb.toString();
    }
}
