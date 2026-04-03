package com.scrappify.repository;

import com.scrappify.entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByStatusOrderByCreatedAtDesc(Purchase.Status status);

    @Query("SELECT COALESCE(SUM(p.totalAmount), 0) FROM Purchase p WHERE p.status = 'ACTIVE' AND p.purchaseDate BETWEEN :from AND :to")
    BigDecimal sumByDateRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    List<Purchase> findByPurchaseDateBetweenAndStatusOrderByPurchaseDateDesc(
            LocalDate from, LocalDate to, Purchase.Status status);
}
