package com.resumegenie.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "career_roadmaps")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class CareerRoadmap {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private User user;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String currentSkills;

    private String targetRole;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String missingSkills;

    @Column(columnDefinition = "LONGTEXT")
    private String roadmap30Day;

    @Column(columnDefinition = "LONGTEXT")
    private String roadmap60Day;

    @Column(columnDefinition = "LONGTEXT")
    private String roadmap90Day;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String recommendations;

    @Column(columnDefinition = "JSON")
    @com.fasterxml.jackson.annotation.JsonRawValue
    private String priorityRanking;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
