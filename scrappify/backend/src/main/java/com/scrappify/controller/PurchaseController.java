package com.scrappify.controller;

import com.scrappify.dto.ApiResponse;
import com.scrappify.dto.PurchaseRequest;
import com.scrappify.service.PurchaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/purchases")
@RequiredArgsConstructor
public class PurchaseController {

    private final PurchaseService purchaseService;

    @GetMapping
    public ResponseEntity<ApiResponse> getAll() {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(purchaseService.getAll()).build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(purchaseService.getById(id)).build());
    }

    @PostMapping
    public ResponseEntity<ApiResponse> create(@Valid @RequestBody PurchaseRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.builder().success(true).data(purchaseService.create(req)).build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> update(@PathVariable Long id, @Valid @RequestBody PurchaseRequest req) {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(purchaseService.update(id, req)).build());
    }

    @PatchMapping("/{id}/void")
    public ResponseEntity<ApiResponse> voidPurchase(@PathVariable Long id) {
        purchaseService.voidPurchase(id);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("Purchase voided").build());
    }
}
