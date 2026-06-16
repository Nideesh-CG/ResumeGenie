package com.resumegenie.controller;

import com.resumegenie.dto.ApiResponse;
import com.resumegenie.dto.dashboard.DashboardStatsDTO;
import com.resumegenie.entity.User;
import com.resumegenie.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Endpoints for retrieving aggregated statistics and activity details")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    @Operation(summary = "Get aggregated dashboard stats for the current user")
    public ResponseEntity<ApiResponse<DashboardStatsDTO>> getStats(@AuthenticationPrincipal User user) {
        DashboardStatsDTO stats = dashboardService.getStats(user.getId());
        return ResponseEntity.ok(ApiResponse.success("Dashboard statistics retrieved successfully", stats));
    }
}
