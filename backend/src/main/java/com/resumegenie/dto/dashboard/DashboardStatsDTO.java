package com.resumegenie.dto.dashboard;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardStatsDTO {
    private long totalResumes;
    private Double averageAtsScore;
    private long coverLettersGenerated;
    private long interviewSessions;
    private long totalATSReports;
}
