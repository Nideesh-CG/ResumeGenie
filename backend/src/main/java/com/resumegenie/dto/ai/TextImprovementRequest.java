package com.resumegenie.dto.ai;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TextImprovementRequest {
    @NotBlank(message = "Text is required")
    private String text;

    @NotBlank(message = "Action is required")
    private String action; // IMPROVE, PROFESSIONAL, SHORTEN, EXPAND, ATS_OPTIMIZE, ADD_METRICS
}
