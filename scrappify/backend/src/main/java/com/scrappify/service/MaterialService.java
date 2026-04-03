package com.scrappify.service;

import com.scrappify.dto.AnalyticsResponse;
import com.scrappify.dto.MaterialRequest;
import com.scrappify.dto.MaterialResponse;
import com.scrappify.entity.Material;
import com.scrappify.entity.MaterialPriceHistory;
import com.scrappify.repository.MaterialPriceHistoryRepository;
import com.scrappify.repository.MaterialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MaterialService {

    private final MaterialRepository materialRepository;
    private final MaterialPriceHistoryRepository priceHistoryRepository;

    public List<MaterialResponse> getAll() {
        return materialRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<MaterialResponse> search(String name, String category) {
        List<Material> results;
        if (name != null && !name.isBlank()) {
            results = materialRepository.findByNameContainingIgnoreCase(name);
        } else if (category != null && !category.isBlank()) {
            results = materialRepository.findByCategoryIgnoreCase(category);
        } else {
            results = materialRepository.findAll();
        }
        return results.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public MaterialResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public MaterialResponse create(MaterialRequest req) {
        Material m = Material.builder()
                .name(req.getName())
                .category(req.getCategory())
                .unit(req.getUnit())
                .description(req.getDescription())
                .defaultPrice(req.getDefaultPrice())
                .currentStock(req.getCurrentStock())
                .minStockLevel(req.getMinStockLevel())
                .maxStockLevel(req.getMaxStockLevel())
                .imageUrl(req.getImageUrl())
                .status(Material.Status.valueOf(req.getStatus()))
                .build();
        return toResponse(materialRepository.save(m));
    }

    public MaterialResponse update(Long id, MaterialRequest req) {
        Material m = findById(id);
        m.setName(req.getName());
        m.setCategory(req.getCategory());
        m.setUnit(req.getUnit());
        m.setDescription(req.getDescription());
        m.setDefaultPrice(req.getDefaultPrice());
        m.setMinStockLevel(req.getMinStockLevel());
        m.setMaxStockLevel(req.getMaxStockLevel());
        m.setImageUrl(req.getImageUrl());
        m.setStatus(Material.Status.valueOf(req.getStatus()));
        return toResponse(materialRepository.save(m));
    }

    public void delete(Long id) {
        materialRepository.deleteById(id);
    }

    public List<String> getCategories() {
        return materialRepository.findAllCategories();
    }

    public MaterialResponse updatePrice(Long id, java.math.BigDecimal price) {
        Material m = findById(id);
        m.setDefaultPrice(price);
        Material saved = materialRepository.save(m);
        // Record price history
        priceHistoryRepository.save(MaterialPriceHistory.builder()
                .material(saved)
                .price(price)
                .build());
        return toResponse(saved);
    }

    public AnalyticsResponse getPriceHistory(Long materialId) {
        List<AnalyticsResponse.PricePoint> points = priceHistoryRepository
                .findByMaterialIdOrderByDateUpdatedAsc(materialId)
                .stream()
                .map(h -> AnalyticsResponse.PricePoint.builder()
                        .date(h.getDateUpdated())
                        .price(h.getPrice())
                        .build())
                .collect(Collectors.toList());
        return AnalyticsResponse.builder().priceHistory(points).build();
    }

    public Material findById(Long id) {
        return materialRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Material not found: " + id));
    }

    /**
     * Find a material by exact name (case-insensitive), or create it if it doesn't exist.
     * Used by the Buy module's default material quick-select.
     */
    public MaterialResponse findOrCreateByName(String name, String unit, String category) {
        return materialRepository.findByNameContainingIgnoreCase(name).stream()
                .filter(m -> m.getName().equalsIgnoreCase(name))
                .findFirst()
                .map(this::toResponse)
                .orElseGet(() -> {
                    Material m = Material.builder()
                            .name(name.trim())
                            .category(category != null && !category.isBlank() ? category : "General")
                            .unit(unit != null && !unit.isBlank() ? unit : "kg")
                            .defaultPrice(java.math.BigDecimal.ONE)
                            .currentStock(java.math.BigDecimal.ZERO)
                            .minStockLevel(java.math.BigDecimal.ZERO)
                            .status(Material.Status.ACTIVE)
                            .build();
                    return toResponse(materialRepository.save(m));
                });
    }

    public MaterialResponse toResponse(Material m) {
        return MaterialResponse.builder()
                .id(m.getId())
                .name(m.getName())
                .category(m.getCategory())
                .unit(m.getUnit())
                .description(m.getDescription())
                .defaultPrice(m.getDefaultPrice())
                .currentStock(m.getCurrentStock())
                .minStockLevel(m.getMinStockLevel())
                .maxStockLevel(m.getMaxStockLevel())
                .stockStatus(m.getStockStatus())
                .status(m.getStatus().name())
                .imageUrl(m.getImageUrl())
                .createdAt(m.getCreatedAt())
                .updatedAt(m.getUpdatedAt())
                .build();
    }
}
