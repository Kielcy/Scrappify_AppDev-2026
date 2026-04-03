package com.scrappify.controller;

import com.scrappify.dto.ApiResponse;
import com.scrappify.dto.SaleRequest;
import com.scrappify.service.SaleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;

    @GetMapping
    public ResponseEntity<ApiResponse> getAll() {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(saleService.getAll()).build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(saleService.getById(id)).build());
    }

    @PostMapping
    public ResponseEntity<ApiResponse> create(@Valid @RequestBody SaleRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.builder().success(true).data(saleService.create(req)).build());
    }

    @PatchMapping("/{id}/void")
    public ResponseEntity<ApiResponse> voidSale(@PathVariable Long id) {
        saleService.voidSale(id);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("Sale voided").build());
    }
}
