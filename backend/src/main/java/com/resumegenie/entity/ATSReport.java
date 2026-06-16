package com.resumegenie.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "ats_reports")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class ATSReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    @JsonIgnore
    private Resume resume;

    @Column(columnDefinition = "TEXT")
    private String jobTitle;

    @Column(columnDefinition = "TEXT")
    private String companyName;

    @Column(columnDefinition = "LONGTEXT")
    private String jobDescription;

    @Column(columnDefinition = "LONGTEXT")
    private String resumeText;

    private Integer atsScore;
    private Double keywordMatchPercentage;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String missingKeywords;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String missingSkills;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String suggestions;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String matchedKeywords;

    private Double readabilityScore;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
