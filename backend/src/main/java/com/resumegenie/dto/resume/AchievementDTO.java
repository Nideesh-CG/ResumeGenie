package com.resumegenie.dto.resume;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AchievementDTO {
    private Long id;
    private String title;
    private String description;
    private String date;
    private Integer sortOrder;
}
