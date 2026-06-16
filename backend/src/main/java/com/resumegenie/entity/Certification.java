package com.resumegenie.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "certifications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Certification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String name;
    private String issuingOrg;
    private String issueDate;
    private String expiryDate;
    private String credentialId;
    private String credentialUrl;

    @Builder.Default
    private Integer sortOrder = 0;
}
