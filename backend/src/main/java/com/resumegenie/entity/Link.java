package com.resumegenie.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "links")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Link {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String label;
    private String url;

    @Builder.Default
    private Integer sortOrder = 0;
}
