package com.resumegenie.entity;

import com.resumegenie.entity.enums.Proficiency;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "skills")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String name;
    private String category;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Proficiency proficiency = Proficiency.INTERMEDIATE;

    @Builder.Default
    private Integer sortOrder = 0;
}
