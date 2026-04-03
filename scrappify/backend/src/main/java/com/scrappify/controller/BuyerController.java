package com.scrappify.controller;

import com.scrappify.dto.ApiResponse;
import com.scrappify.dto.BuyerRequest;
import com.scrappify.service.BuyerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/buyers")
@RequiredArgsConstructor
public class BuyerController {

    private final BuyerService buyerService;

    @GetMapping
    public ResponseEntity<ApiResponse> getAll() {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(buyerService.getAll()).build());
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse> getActive() {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(buyerService.getActive()).build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(buyerService.getById(id)).build());
    }

    @PostMapping
    public ResponseEntity<ApiResponse> create(@Valid @RequestBody BuyerRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.builder().success(true).data(buyerService.create(req)).build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> update(@PathVariable Long id, @Valid @RequestBody BuyerRequest req) {
        return ResponseEntity.ok(ApiResponse.builder().success(true).data(buyerService.update(id, req)).build());
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<ApiResponse> deactivate(@PathVariable Long id) {
        buyerService.deactivate(id);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("Buyer deactivated").build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> delete(@PathVariable Long id) {
        buyerService.delete(id);
        return ResponseEntity.ok(ApiResponse.builder().success(true).message("Deleted").build());
    }
}
