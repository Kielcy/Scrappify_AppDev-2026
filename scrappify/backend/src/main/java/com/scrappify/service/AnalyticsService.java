package com.scrappify.service;

import com.scrappify.dto.AnalyticsResponse;
import com.scrappify.entity.StockHistory;
import com.scrappify.repository.StockHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final StockHistoryRepository stockHistoryRepository;
    private final MaterialService materialService;

    public AnalyticsResponse getStockHistory(Long materialId, Integer days) {
        LocalDateTime from = days != null
                ? LocalDateTime.now().minusDays(days)
                : LocalDateTime.of(2000, 1, 1, 0, 0);

        List<StockHistory> raw = stockHistoryRepository
                .findByMaterialIdAndDateAfter(materialId, from);

        // Build running stock from current stock backwards
        BigDecimal currentStock = materialService.findById(materialId).getCurrentStock();
        List<AnalyticsResponse.StockPoint> points = new ArrayList<>();

        // Calculate running total forward
        BigDecimal running = BigDecimal.ZERO;
        for (StockHistory h : raw) {
            running = running.add(h.getQuantityChange());
            points.add(AnalyticsResponse.StockPoint.builder()
                    .date(h.getDate())
                    .quantityChange(h.getQuantityChange())
                    .type(h.getType().name())
                    .runningStock(running)
                    .build());
        }

        return AnalyticsResponse.builder().stockHistory(points).build();
    }

    public AnalyticsResponse getPriceHistory(Long materialId) {
        return materialService.getPriceHistory(materialId);
    }
}
