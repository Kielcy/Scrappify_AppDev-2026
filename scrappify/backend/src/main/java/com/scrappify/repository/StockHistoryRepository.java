package com.scrappify.repository;

import com.scrappify.entity.StockHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface StockHistoryRepository extends JpaRepository<StockHistory, Long> {
    List<StockHistory> findByMaterialIdOrderByDateAsc(Long materialId);

    @Query("SELECT s FROM StockHistory s WHERE s.material.id = :materialId AND s.date >= :from ORDER BY s.date ASC")
    List<StockHistory> findByMaterialIdAndDateAfter(@Param("materialId") Long materialId, @Param("from") LocalDateTime from);

    List<StockHistory> findTop50ByMaterialIdOrderByDateDesc(Long materialId);
}
