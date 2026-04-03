package com.scrappify.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class SaleRequest {
    @NotNull(message = "Buyer is required")
    private Long buyerId;

    @NotNull(message = "Sale date is required")
    private LocalDate saleDate;

    private String notes;

    @NotEmpty(message = "At least one item is required")
    private List<SaleItemRequest> items;

    @Data
    public static class SaleItemRequest {
        @NotNull private Long materialId;
        @NotNull @DecimalMin("0.01") private BigDecimal quantity;
        @NotNull @DecimalMin("0.01") private BigDecimal sellingPrice;
    }
}
