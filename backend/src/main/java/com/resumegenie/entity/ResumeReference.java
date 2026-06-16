package com.resumegenie.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "resume_references")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeReference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String name;
    private String position;
    private String company;
    private String email;
    private String phone;

    @Builder.Default
    private Integer sortOrder = 0;
}
