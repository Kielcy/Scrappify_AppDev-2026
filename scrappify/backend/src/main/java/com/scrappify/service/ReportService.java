package com.scrappify.service;

import com.scrappify.dto.ReportResponse;
import com.scrappify.entity.Expense;
import com.scrappify.entity.Purchase;
import com.scrappify.entity.Sale;
import com.scrappify.repository.ExpenseRepository;
import com.scrappify.repository.PurchaseRepository;
import com.scrappify.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final SaleRepository saleRepository;
    private final PurchaseRepository purchaseRepository;
    private final ExpenseRepository expenseRepository;
    private final SaleService saleService;
    private final PurchaseService purchaseService;

    public ReportResponse generate(String type, LocalDate from, LocalDate to) {
        LocalDate[] range = resolveRange(type, from, to);
        LocalDate start = range[0];
        LocalDate end = range[1];

        BigDecimal totalSales = saleRepository.sumByDateRange(start, end);
        BigDecimal totalPurchases = purchaseRepository.sumByDateRange(start, end);
        BigDecimal totalExpenses = expenseRepository.sumByDateRange(start, end);
        BigDecimal netProfit = totalSales.subtract(totalPurchases).subtract(totalExpenses);
        BigDecimal netMargin = totalSales.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : netProfit.divide(totalSales, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100));

        List<Sale> sales = saleRepository.findBySaleDateBetweenAndStatusOrderBySaleDateDesc(start, end, Sale.Status.ACTIVE);
        List<Purchase> purchases = purchaseRepository.findByPurchaseDateBetweenAndStatusOrderByPurchaseDateDesc(start, end, Purchase.Status.ACTIVE);
        List<Expense> expenses = expenseRepository.findByExpenseDateBetweenOrderByExpenseDateDesc(start, end);

        return ReportResponse.builder()
                .reportType(type.toUpperCase())
                .fromDate(start)
                .toDate(end)
                .totalSales(totalSales)
                .totalPurchases(totalPurchases)
                .totalExpenses(totalExpenses)
                .netProfit(netProfit)
                .netMargin(netMargin.setScale(2, RoundingMode.HALF_UP))
                .sales(sales.stream().map(saleService::toResponse).collect(Collectors.toList()))
                .purchases(purchases.stream().map(purchaseService::toResponse).collect(Collectors.toList()))
                .expenses(expenses.stream().map(e -> ReportResponse.ExpenseDto.builder()
                        .id(e.getId())
                        .category(e.getCategory())
                        .description(e.getDescription())
                        .amount(e.getAmount())
                        .expenseDate(e.getExpenseDate())
                        .build()).collect(Collectors.toList()))
                .build();
    }

    private LocalDate[] resolveRange(String type, LocalDate from, LocalDate to) {
        LocalDate today = LocalDate.now();
        return switch (type.toUpperCase()) {
            case "DAILY" -> new LocalDate[]{today, today};
            case "WEEKLY" -> new LocalDate[]{today.minusDays(6), today};
            case "MONTHLY" -> new LocalDate[]{today.with(TemporalAdjusters.firstDayOfMonth()), today.with(TemporalAdjusters.lastDayOfMonth())};
            default -> new LocalDate[]{from != null ? from : today.minusMonths(1), to != null ? to : today};
        };
    }
}
