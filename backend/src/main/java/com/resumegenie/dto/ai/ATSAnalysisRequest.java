package com.resumegenie.dto.ai;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ATSAnalysisRequest {
    private Long resumeId;
    private String resumeText;
    private String jobTitle;
    private String companyName;
    private String jobDescription;
}
