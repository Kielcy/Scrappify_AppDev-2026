package com.scrappify.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class MaterialRequest {
    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Category is required")
    private String category;

    @NotBlank(message = "Unit is required")
    private String unit;

    private String description;

    @NotNull(message = "Default price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
    private BigDecimal defaultPrice;

    @DecimalMin(value = "0.0", message = "Stock cannot be negative")
    private BigDecimal currentStock = BigDecimal.ZERO;

    @DecimalMin(value = "0.0", message = "Min stock cannot be negative")
    private BigDecimal minStockLevel = BigDecimal.ZERO;

    private BigDecimal maxStockLevel;
    private String imageUrl;
    private String status = "ACTIVE";
}
