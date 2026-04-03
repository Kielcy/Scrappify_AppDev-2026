package com.scrappify.repository;

import com.scrappify.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface SaleRepository extends JpaRepository<Sale, Long> {
    List<Sale> findByStatusOrderByCreatedAtDesc(Sale.Status status);

    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.status = 'ACTIVE' AND s.saleDate BETWEEN :from AND :to")
    BigDecimal sumByDateRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    List<Sale> findBySaleDateBetweenAndStatusOrderBySaleDateDesc(
            LocalDate from, LocalDate to, Sale.Status status);
}
