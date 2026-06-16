package com.resumegenie.dto.resume;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LanguageDTO {
    private Long id;
    private String name;
    private String proficiency;
    private Integer sortOrder;
}
