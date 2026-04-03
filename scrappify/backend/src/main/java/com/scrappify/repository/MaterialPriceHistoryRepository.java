package com.scrappify.repository;

import com.scrappify.entity.MaterialPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaterialPriceHistoryRepository extends JpaRepository<MaterialPriceHistory, Long> {
    List<MaterialPriceHistory> findByMaterialIdOrderByDateUpdatedAsc(Long materialId);
    List<MaterialPriceHistory> findTop30ByMaterialIdOrderByDateUpdatedDesc(Long materialId);
}
