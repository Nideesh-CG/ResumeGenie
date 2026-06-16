package com.resumegenie.dto.ai;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CareerChatRequest {
    @NotBlank(message = "Message is required")
    private String message;

    private String sessionId;
}
