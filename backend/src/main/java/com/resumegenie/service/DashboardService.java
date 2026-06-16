package com.resumegenie.service;

import com.resumegenie.dto.dashboard.DashboardStatsDTO;
import com.resumegenie.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ResumeRepository resumeRepository;
    private final ATSReportRepository atsReportRepository;
    private final CoverLetterRepository coverLetterRepository;
    private final InterviewSessionRepository interviewSessionRepository;

    public DashboardStatsDTO getStats(Long userId) {
        return DashboardStatsDTO.builder()
                .totalResumes(resumeRepository.countByUserId(userId))
                .averageAtsScore(atsReportRepository.findAverageScoreByUserId(userId))
                .coverLettersGenerated(coverLetterRepository.countByUserId(userId))
                .interviewSessions(interviewSessionRepository.countByUserId(userId))
                .totalATSReports(atsReportRepository.countByUserId(userId))
                .build();
    }
}
