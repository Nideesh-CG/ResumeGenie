package com.resumegenie.dto.ai;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class InterviewPrepRequest {
    @NotBlank(message = "Target role is required")
    private String targetRole;

    private String difficulty; // EASY, MEDIUM, HARD
    private Integer questionCount;
}
