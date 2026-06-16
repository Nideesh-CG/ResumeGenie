package com.resumegenie.dto.resume;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SkillDTO {
    private Long id;
    private String name;
    private String category;
    private String proficiency;
    private Integer sortOrder;
}
