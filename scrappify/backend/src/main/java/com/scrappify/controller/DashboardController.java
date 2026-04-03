package com.scrappify.controller;

import com.scrappify.dto.ApiResponse;
import com.scrappify.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<ApiResponse> getDashboard() {
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .data(dashboardService.getDashboard())
                .build());
    }
}
