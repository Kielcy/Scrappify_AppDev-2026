package com.scrappify.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class DashboardResponse {
    private BigDecimal totalSales;
    private BigDecimal totalPurchases;
    private BigDecimal totalExpenses;
    private BigDecimal netProfit;
    private BigDecimal netMargin;
    private long totalMaterials;
    private long lowStockCount;
    private long outOfStockCount;
    private long inStockCount;
    private List<MaterialResponse> lowStockMaterials;
    private List<MaterialResponse> topStockMaterials;
    private List<MaterialResponse> bottomStockMaterials;
    private List<SaleResponse> recentSales;
    private List<PurchaseResponse> recentPurchases;
    private List<ExpenseDto> recentExpenses;

    @Data
    @Builder
    public static class ExpenseDto {
        private Long id;
        private String category;
        private String description;
        private java.math.BigDecimal amount;
        private java.time.LocalDate expenseDate;
    }
}
