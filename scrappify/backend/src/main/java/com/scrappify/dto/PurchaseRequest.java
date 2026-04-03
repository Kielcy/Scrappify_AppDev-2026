package com.scrappify.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class PurchaseRequest {
    @NotBlank(message = "Seller name is required")
    private String sellerName;

    @NotNull(message = "Purchase date is required")
    private LocalDate purchaseDate;

    private String notes;

    @NotEmpty(message = "At least one item is required")
    private List<PurchaseItemRequest> items;

    @Data
    public static class PurchaseItemRequest {
        @NotNull private Long materialId;
        @NotNull @DecimalMin("0.01") private BigDecimal quantity;
        @NotNull @DecimalMin("0.01") private BigDecimal buyingPrice;
    }
}
