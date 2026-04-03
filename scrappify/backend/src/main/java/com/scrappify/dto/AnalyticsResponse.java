package com.scrappify.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class AnalyticsResponse {

    private List<PricePoint> priceHistory;
    private List<StockPoint> stockHistory;

    @Data
    @Builder
    public static class PricePoint {
        private LocalDateTime date;
        private BigDecimal price;
    }

    @Data
    @Builder
    public static class StockPoint {
        private LocalDateTime date;
        private BigDecimal quantityChange;
        private String type;
        private BigDecimal runningStock;
    }
}
