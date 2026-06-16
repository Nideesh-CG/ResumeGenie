package com.resumegenie.dto.ai;

import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SkillGapRequest {
    @NotBlank(message = "Target role is required")
    private String targetRole;
    private List<String> currentSkills;
}
