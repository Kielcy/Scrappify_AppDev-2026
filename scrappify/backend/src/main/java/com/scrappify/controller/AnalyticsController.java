package com.scrappify.controller;

import com.scrappify.dto.ApiResponse;
import com.scrappify.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/materials/{id}/price-history")
    public ResponseEntity<ApiResponse> getPriceHistory(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(analyticsService.getPriceHistory(id)).build());
    }

    @GetMapping("/materials/{id}/stock-history")
    public ResponseEntity<ApiResponse> getStockHistory(
            @PathVariable Long id,
            @RequestParam(required = false) Integer days) {
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(analyticsService.getStockHistory(id, days)).build());
    }
}
