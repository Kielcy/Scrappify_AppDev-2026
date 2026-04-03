package com.scrappify.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class ReportResponse {
    private String reportType;
    private LocalDate fromDate;
    private LocalDate toDate;
    private BigDecimal totalSales;
    private BigDecimal totalPurchases;
    private BigDecimal totalExpenses;
    private BigDecimal netProfit;
    private BigDecimal netMargin;
    private List<PurchaseResponse> purchases;
    private List<SaleResponse> sales;
    private List<ExpenseDto> expenses;

    @Data
    @Builder
    public static class ExpenseDto {
        private Long id;
        private String category;
        private String description;
        private BigDecimal amount;
        private LocalDate expenseDate;
    }
}
