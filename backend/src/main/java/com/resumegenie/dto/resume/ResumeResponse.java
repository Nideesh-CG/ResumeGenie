package com.resumegenie.dto.resume;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeResponse {

    private Long id;
    private String title;
    private String targetRole;
    private String templateType;
    private String status;

    // Personal Info
    private String fullName;
    private String email;
    private String phone;
    private String address;
    private String linkedIn;
    private String github;
    private String website;
    private String portfolio;

    private String professionalSummary;

    private List<EducationDTO> educations;
    private List<WorkExperienceDTO> workExperiences;
    private List<ProjectDTO> projects;
    private List<SkillDTO> skills;
    private List<CertificationDTO> certifications;
    private List<AchievementDTO> achievements;
    private List<LanguageDTO> languages;
    private List<LinkDTO> links;
    private List<ReferenceDTO> references;
    private List<InternshipDTO> internships;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
