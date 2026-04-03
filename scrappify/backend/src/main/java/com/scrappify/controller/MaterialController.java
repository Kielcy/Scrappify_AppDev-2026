package com.scrappify.controller;

import com.scrappify.dto.ApiResponse;
import com.scrappify.dto.MaterialRequest;
import com.scrappify.service.MaterialService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/materials")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping
    public ResponseEntity<ApiResponse> getAll(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(materialService.search(name, category)).build());
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse> getCategories() {
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(materialService.getCategories()).build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(materialService.getById(id)).build());
    }

    @PostMapping
    public ResponseEntity<ApiResponse> create(@Valid @RequestBody MaterialRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.builder().success(true)
                        .data(materialService.create(req)).build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> update(@PathVariable Long id, @Valid @RequestBody MaterialRequest req) {
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(materialService.update(id, req)).build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> delete(@PathVariable Long id) {
        materialService.delete(id);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("Deleted").build());
    }

    /**
     * PATCH /api/materials/{id}/price
     * Body: { "defaultPrice": 12.50 }
     * Updates only the default price of a material.
     */
    @PatchMapping("/{id}/price")
    public ResponseEntity<ApiResponse> updatePrice(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, java.math.BigDecimal> body) {
        java.math.BigDecimal price = body.get("defaultPrice");
        if (price == null || price.compareTo(java.math.BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.builder().success(false).message("Price must be greater than 0").build());
        }
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(materialService.updatePrice(id, price)).build());
    }

    /**
     * POST /api/materials/find-or-create
     * Body: { "name": "Steel", "unit": "kg", "category": "Metal" }
     * Returns existing material or creates a new one.
     */
    @PostMapping("/find-or-create")
    public ResponseEntity<ApiResponse> findOrCreate(@RequestBody java.util.Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.builder().success(false).message("Name is required").build());
        }
        return ResponseEntity.ok(ApiResponse.builder().success(true)
                .data(materialService.findOrCreateByName(name, body.get("unit"), body.get("category")))
                .build());
    }
}
