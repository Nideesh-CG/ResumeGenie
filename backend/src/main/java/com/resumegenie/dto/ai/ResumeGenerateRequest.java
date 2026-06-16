package com.resumegenie.dto.ai;

import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ResumeGenerateRequest {
    @NotBlank(message = "Target role is required")
    private String targetRole;
    private List<String> skills;
    private String education;
    private String experience;
    private String projects;
}
