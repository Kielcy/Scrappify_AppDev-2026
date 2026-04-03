package com.scrappify.service;

import com.scrappify.dto.DashboardResponse;
import com.scrappify.entity.Expense;
import com.scrappify.entity.Material;
import com.scrappify.entity.Purchase;
import com.scrappify.entity.Sale;
import com.scrappify.repository.ExpenseRepository;
import com.scrappify.repository.MaterialRepository;
import com.scrappify.repository.PurchaseRepository;
import com.scrappify.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final SaleRepository saleRepository;
    private final PurchaseRepository purchaseRepository;
    private final ExpenseRepository expenseRepository;
    private final MaterialRepository materialRepository;
    private final MaterialService materialService;
    private final SaleService saleService;
    private final PurchaseService purchaseService;

    public DashboardResponse getDashboard() {
        LocalDate start = LocalDate.of(2000, 1, 1);
        LocalDate end = LocalDate.now();

        BigDecimal totalSales = saleRepository.sumByDateRange(start, end);
        BigDecimal totalPurchases = purchaseRepository.sumByDateRange(start, end);
        BigDecimal totalExpenses = expenseRepository.sumByDateRange(start, end);
        BigDecimal netProfit = totalSales.subtract(totalPurchases).subtract(totalExpenses);
        BigDecimal netMargin = totalSales.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : netProfit.divide(totalSales, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100));

        List<Material> allMaterials = materialRepository.findAll();
        long lowStockCount = allMaterials.stream().filter(m -> "LOW_STOCK".equals(m.getStockStatus())).count();
        long outOfStockCount = allMaterials.stream().filter(m -> "OUT_OF_STOCK".equals(m.getStockStatus())).count();
        long inStockCount = allMaterials.stream().filter(m -> "IN_STOCK".equals(m.getStockStatus())).count();

        List<Material> lowStock = allMaterials.stream()
                .filter(m -> "LOW_STOCK".equals(m.getStockStatus()) || "OUT_OF_STOCK".equals(m.getStockStatus()))
                .collect(Collectors.toList());

        // Top 5 highest stock
        List<Material> topStock = allMaterials.stream()
                .sorted(Comparator.comparing(Material::getCurrentStock).reversed())
                .limit(5).collect(Collectors.toList());

        // Top 5 lowest stock (active, non-zero)
        List<Material> bottomStock = allMaterials.stream()
                .filter(m -> m.getCurrentStock().compareTo(BigDecimal.ZERO) > 0)
                .sorted(Comparator.comparing(Material::getCurrentStock))
                .limit(5).collect(Collectors.toList());

        List<Sale> recentSales = saleRepository.findByStatusOrderByCreatedAtDesc(Sale.Status.ACTIVE)
                .stream().limit(5).collect(Collectors.toList());
        List<Purchase> recentPurchases = purchaseRepository.findByStatusOrderByCreatedAtDesc(Purchase.Status.ACTIVE)
                .stream().limit(5).collect(Collectors.toList());
        List<Expense> recentExpenses = expenseRepository.findAllByOrderByExpenseDateDesc()
                .stream().limit(5).collect(Collectors.toList());

        return DashboardResponse.builder()
                .totalSales(totalSales)
                .totalPurchases(totalPurchases)
                .totalExpenses(totalExpenses)
                .netProfit(netProfit)
                .netMargin(netMargin.setScale(2, RoundingMode.HALF_UP))
                .totalMaterials(allMaterials.size())
                .lowStockCount(lowStockCount)
                .outOfStockCount(outOfStockCount)
                .inStockCount(inStockCount)
                .lowStockMaterials(lowStock.stream().map(materialService::toResponse).collect(Collectors.toList()))
                .topStockMaterials(topStock.stream().map(materialService::toResponse).collect(Collectors.toList()))
                .bottomStockMaterials(bottomStock.stream().map(materialService::toResponse).collect(Collectors.toList()))
                .recentSales(recentSales.stream().map(saleService::toResponse).collect(Collectors.toList()))
                .recentPurchases(recentPurchases.stream().map(purchaseService::toResponse).collect(Collectors.toList()))
                .recentExpenses(recentExpenses.stream().map(e -> DashboardResponse.ExpenseDto.builder()
                        .id(e.getId()).category(e.getCategory()).description(e.getDescription())
                        .amount(e.getAmount()).expenseDate(e.getExpenseDate()).build())
                        .collect(Collectors.toList()))
                .build();
    }
}
