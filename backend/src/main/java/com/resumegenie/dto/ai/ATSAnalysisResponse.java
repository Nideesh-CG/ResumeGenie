package com.resumegenie.dto.ai;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ATSAnalysisResponse {
    private Integer atsScore;
    private Double keywordMatchPercentage;
    private List<String> matchedKeywords;
    private List<String> missingKeywords;
    private List<String> missingSkills;
    private List<String> suggestions;
    private Double readabilityScore;
}
