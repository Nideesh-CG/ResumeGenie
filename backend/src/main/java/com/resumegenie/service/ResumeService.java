package com.resumegenie.service;

import com.resumegenie.dto.resume.*;
import com.resumegenie.entity.*;
import com.resumegenie.entity.enums.Proficiency;
import com.resumegenie.entity.enums.ResumeStatus;
import com.resumegenie.entity.enums.TemplateType;
import com.resumegenie.exception.ResourceNotFoundException;
import com.resumegenie.repository.ResumeRepository;
import com.resumegenie.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;

    @Transactional
    public ResumeResponse createResume(Long userId, ResumeRequest request) {
        log.info("Creating resume for user ID: {} with title: {}", userId, request.getTitle());
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Resume resume = Resume.builder()
                .user(user)
                .title(request.getTitle())
                .targetRole(request.getTargetRole())
                .templateType(request.getTemplateType() != null ?
                        TemplateType.valueOf(request.getTemplateType()) : TemplateType.ATS_FRIENDLY)
                .status(ResumeStatus.DRAFT)
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .address(request.getAddress())
                .linkedIn(request.getLinkedIn())
                .github(request.getGithub())
                .website(request.getWebsite())
                .portfolio(request.getPortfolio())
                .professionalSummary(request.getProfessionalSummary())
                .build();

        mapSectionsToEntity(request, resume);
        resume = resumeRepository.save(resume);
        log.info("Resume created successfully with ID: {} for user ID: {}", resume.getId(), userId);
        return mapToResponse(resume);
    }

    @Transactional
    public ResumeResponse updateResume(Long userId, Long resumeId, ResumeRequest request) {
        log.info("Updating resume with ID: {} for user ID: {}", resumeId, userId);
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));

        if (!resume.getUser().getId().equals(userId)) {
            log.warn("Ownership check failed: Resume ID {} does not belong to user ID {}", resumeId, userId);
            throw new ResourceNotFoundException("Resume", "id", resumeId);
        }

        resume.setTitle(request.getTitle());
        resume.setTargetRole(request.getTargetRole());
        if (request.getTemplateType() != null) {
            resume.setTemplateType(TemplateType.valueOf(request.getTemplateType()));
        }
        if (request.getStatus() != null) {
            resume.setStatus(ResumeStatus.valueOf(request.getStatus()));
        }
        resume.setFullName(request.getFullName());
        resume.setEmail(request.getEmail());
        resume.setPhone(request.getPhone());
        resume.setAddress(request.getAddress());
        resume.setLinkedIn(request.getLinkedIn());
        resume.setGithub(request.getGithub());
        resume.setWebsite(request.getWebsite());
        resume.setPortfolio(request.getPortfolio());
        resume.setProfessionalSummary(request.getProfessionalSummary());

        // Clear and re-add sections
        resume.getEducations().clear();
        resume.getWorkExperiences().clear();
        resume.getProjects().clear();
        resume.getSkills().clear();
        resume.getCertifications().clear();
        resume.getAchievements().clear();
        resume.getLanguages().clear();
        resume.getLinks().clear();
        resume.getReferences().clear();
        resume.getInternships().clear();

        mapSectionsToEntity(request, resume);
        resume = resumeRepository.save(resume);
        log.info("Resume updated successfully with ID: {} for user ID: {}", resumeId, userId);
        return mapToResponse(resume);
    }

    @Transactional(readOnly = true)
    public ResumeResponse getResume(Long userId, Long resumeId) {
        log.info("Retrieving resume with ID: {} for user ID: {}", resumeId, userId);
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));
        if (!resume.getUser().getId().equals(userId)) {
            log.warn("Ownership check failed: Resume ID {} does not belong to user ID {}", resumeId, userId);
            throw new ResourceNotFoundException("Resume", "id", resumeId);
        }
        log.info("Resume with ID: {} retrieved successfully for user ID: {}", resumeId, userId);
        return mapToResponse(resume);
    }

    @Transactional(readOnly = true)
    public Page<ResumeResponse> getUserResumes(Long userId, int page, int size, String status) {
        log.info("Querying resumes list for user ID: {} with page: {}, size: {}, status filter: {}", userId, page, size, status);
        Pageable pageable = PageRequest.of(page, size);
        Page<Resume> resumes;

        if (status != null && !status.isEmpty()) {
            resumes = resumeRepository.findByUserIdAndStatusOrderByUpdatedAtDesc(
                    userId, ResumeStatus.valueOf(status), pageable);
        } else {
            resumes = resumeRepository.findByUserIdOrderByUpdatedAtDesc(userId, pageable);
        }

        log.info("Found {} resumes in current page for user ID: {}", resumes.getNumberOfElements(), userId);
        java.util.List<ResumeResponse> content = resumes.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return new org.springframework.data.domain.PageImpl<>(content, pageable, resumes.getTotalElements());
    }

    @Transactional
    public void deleteResume(Long userId, Long resumeId) {
        log.info("Deleting resume with ID: {} for user ID: {}", resumeId, userId);
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));
        if (!resume.getUser().getId().equals(userId)) {
            log.warn("Ownership check failed: Resume ID {} does not belong to user ID {}", resumeId, userId);
            throw new ResourceNotFoundException("Resume", "id", resumeId);
        }
        resumeRepository.delete(resume);
        log.info("Resume deleted successfully with ID: {} for user ID: {}", resumeId, userId);
    }

    // ─── Helper Methods ──────────────────────────────────────────

    private void mapSectionsToEntity(ResumeRequest request, Resume resume) {
        if (request.getEducations() != null) {
            request.getEducations().forEach(dto -> {
                Education ed = Education.builder()
                        .resume(resume)
                        .institution(dto.getInstitution())
                        .degree(dto.getDegree())
                        .fieldOfStudy(dto.getFieldOfStudy())
                        .startDate(dto.getStartDate())
                        .endDate(dto.getEndDate())
                        .gpa(dto.getGpa())
                        .description(dto.getDescription())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getEducations().add(ed);
            });
        }

        if (request.getWorkExperiences() != null) {
            request.getWorkExperiences().forEach(dto -> {
                WorkExperience we = WorkExperience.builder()
                        .resume(resume)
                        .company(dto.getCompany())
                        .position(dto.getPosition())
                        .location(dto.getLocation())
                        .startDate(dto.getStartDate())
                        .endDate(dto.getEndDate())
                        .current(dto.isCurrent())
                        .description(dto.getDescription())
                        .bulletPoints(dto.getBulletPoints() != null ? new ArrayList<>(dto.getBulletPoints()) : new ArrayList<>())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getWorkExperiences().add(we);
            });
        }

        if (request.getProjects() != null) {
            request.getProjects().forEach(dto -> {
                Project p = Project.builder()
                        .resume(resume)
                        .name(dto.getName())
                        .description(dto.getDescription())
                        .technologies(dto.getTechnologies())
                        .liveUrl(dto.getLiveUrl())
                        .repoUrl(dto.getRepoUrl())
                        .startDate(dto.getStartDate())
                        .endDate(dto.getEndDate())
                        .bulletPoints(dto.getBulletPoints() != null ? new ArrayList<>(dto.getBulletPoints()) : new ArrayList<>())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getProjects().add(p);
            });
        }

        if (request.getSkills() != null) {
            request.getSkills().forEach(dto -> {
                Skill s = Skill.builder()
                        .resume(resume)
                        .name(dto.getName())
                        .category(dto.getCategory())
                        .proficiency(dto.getProficiency() != null ?
                                Proficiency.valueOf(dto.getProficiency()) : Proficiency.INTERMEDIATE)
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getSkills().add(s);
            });
        }

        if (request.getCertifications() != null) {
            request.getCertifications().forEach(dto -> {
                Certification c = Certification.builder()
                        .resume(resume)
                        .name(dto.getName())
                        .issuingOrg(dto.getIssuingOrg())
                        .issueDate(dto.getIssueDate())
                        .expiryDate(dto.getExpiryDate())
                        .credentialId(dto.getCredentialId())
                        .credentialUrl(dto.getCredentialUrl())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getCertifications().add(c);
            });
        }

        if (request.getAchievements() != null) {
            request.getAchievements().forEach(dto -> {
                Achievement a = Achievement.builder()
                        .resume(resume)
                        .title(dto.getTitle())
                        .description(dto.getDescription())
                        .date(dto.getDate())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getAchievements().add(a);
            });
        }

        if (request.getLanguages() != null) {
            request.getLanguages().forEach(dto -> {
                Language l = Language.builder()
                        .resume(resume)
                        .name(dto.getName())
                        .proficiency(dto.getProficiency())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getLanguages().add(l);
            });
        }

        if (request.getLinks() != null) {
            request.getLinks().forEach(dto -> {
                Link lnk = Link.builder()
                        .resume(resume)
                        .label(dto.getLabel())
                        .url(dto.getUrl())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getLinks().add(lnk);
            });
        }

        if (request.getReferences() != null) {
            request.getReferences().forEach(dto -> {
                ResumeReference ref = ResumeReference.builder()
                        .resume(resume)
                        .name(dto.getName())
                        .position(dto.getPosition())
                        .company(dto.getCompany())
                        .email(dto.getEmail())
                        .phone(dto.getPhone())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getReferences().add(ref);
            });
        }

        if (request.getInternships() != null) {
            request.getInternships().forEach(dto -> {
                Internship intern = Internship.builder()
                        .resume(resume)
                        .company(dto.getCompany())
                        .role(dto.getRole())
                        .location(dto.getLocation())
                        .startDate(dto.getStartDate())
                        .endDate(dto.getEndDate())
                        .description(dto.getDescription())
                        .bulletPoints(dto.getBulletPoints() != null ? new ArrayList<>(dto.getBulletPoints()) : new ArrayList<>())
                        .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                        .build();
                resume.getInternships().add(intern);
            });
        }
    }

    public ResumeResponse mapToResponse(Resume resume) {
        return ResumeResponse.builder()
                .id(resume.getId())
                .title(resume.getTitle())
                .targetRole(resume.getTargetRole())
                .templateType(resume.getTemplateType() != null ? resume.getTemplateType().name() : null)
                .status(resume.getStatus() != null ? resume.getStatus().name() : null)
                .fullName(resume.getFullName())
                .email(resume.getEmail())
                .phone(resume.getPhone())
                .address(resume.getAddress())
                .linkedIn(resume.getLinkedIn())
                .github(resume.getGithub())
                .website(resume.getWebsite())
                .portfolio(resume.getPortfolio())
                .professionalSummary(resume.getProfessionalSummary())
                .educations(resume.getEducations().stream().map(e -> EducationDTO.builder()
                        .id(e.getId()).institution(e.getInstitution()).degree(e.getDegree())
                        .fieldOfStudy(e.getFieldOfStudy()).startDate(e.getStartDate())
                        .endDate(e.getEndDate()).gpa(e.getGpa()).description(e.getDescription())
                        .sortOrder(e.getSortOrder()).build()).collect(Collectors.toList()))
                .workExperiences(resume.getWorkExperiences().stream().map(w -> WorkExperienceDTO.builder()
                        .id(w.getId()).company(w.getCompany()).position(w.getPosition())
                        .location(w.getLocation()).startDate(w.getStartDate()).endDate(w.getEndDate())
                        .current(w.isCurrent()).description(w.getDescription())
                        .bulletPoints(w.getBulletPoints() != null ? new ArrayList<>(w.getBulletPoints()) : new ArrayList<>()).sortOrder(w.getSortOrder()).build()).collect(Collectors.toList()))
                .projects(resume.getProjects().stream().map(p -> ProjectDTO.builder()
                        .id(p.getId()).name(p.getName()).description(p.getDescription())
                        .technologies(p.getTechnologies()).liveUrl(p.getLiveUrl()).repoUrl(p.getRepoUrl())
                        .startDate(p.getStartDate()).endDate(p.getEndDate())
                        .bulletPoints(p.getBulletPoints() != null ? new ArrayList<>(p.getBulletPoints()) : new ArrayList<>()).sortOrder(p.getSortOrder()).build()).collect(Collectors.toList()))
                .skills(resume.getSkills().stream().map(s -> SkillDTO.builder()
                        .id(s.getId()).name(s.getName()).category(s.getCategory())
                        .proficiency(s.getProficiency() != null ? s.getProficiency().name() : null).sortOrder(s.getSortOrder()).build()).collect(Collectors.toList()))
                .certifications(resume.getCertifications().stream().map(c -> CertificationDTO.builder()
                        .id(c.getId()).name(c.getName()).issuingOrg(c.getIssuingOrg())
                        .issueDate(c.getIssueDate()).expiryDate(c.getExpiryDate())
                        .credentialId(c.getCredentialId()).credentialUrl(c.getCredentialUrl())
                        .sortOrder(c.getSortOrder()).build()).collect(Collectors.toList()))
                .achievements(resume.getAchievements().stream().map(a -> AchievementDTO.builder()
                        .id(a.getId()).title(a.getTitle()).description(a.getDescription())
                        .date(a.getDate()).sortOrder(a.getSortOrder()).build()).collect(Collectors.toList()))
                .languages(resume.getLanguages().stream().map(l -> LanguageDTO.builder()
                        .id(l.getId()).name(l.getName()).proficiency(l.getProficiency())
                        .sortOrder(l.getSortOrder()).build()).collect(Collectors.toList()))
                .links(resume.getLinks().stream().map(l -> LinkDTO.builder()
                        .id(l.getId()).label(l.getLabel()).url(l.getUrl())
                        .sortOrder(l.getSortOrder()).build()).collect(Collectors.toList()))
                .references(resume.getReferences().stream().map(r -> ReferenceDTO.builder()
                        .id(r.getId()).name(r.getName()).position(r.getPosition())
                        .company(r.getCompany()).email(r.getEmail()).phone(r.getPhone())
                        .sortOrder(r.getSortOrder()).build()).collect(Collectors.toList()))
                .internships(resume.getInternships().stream().map(i -> InternshipDTO.builder()
                        .id(i.getId()).company(i.getCompany()).role(i.getRole())
                        .location(i.getLocation()).startDate(i.getStartDate()).endDate(i.getEndDate())
                        .description(i.getDescription()).bulletPoints(i.getBulletPoints() != null ? new ArrayList<>(i.getBulletPoints()) : new ArrayList<>())
                        .sortOrder(i.getSortOrder()).build()).collect(Collectors.toList()))
                .createdAt(resume.getCreatedAt())
                .updatedAt(resume.getUpdatedAt())
                .build();
    }
}
