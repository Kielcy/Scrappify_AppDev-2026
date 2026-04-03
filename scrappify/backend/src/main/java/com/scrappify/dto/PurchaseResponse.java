package com.scrappify.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PurchaseResponse {
    private Long id;
    private String sellerName;
    private LocalDate purchaseDate;
    private BigDecimal totalAmount;
    private String notes;
    private String status;
    private List<ItemDto> items;
    private LocalDateTime createdAt;

    @Data
    @Builder
    public static class ItemDto {
        private Long id;
        private Long materialId;
        private String materialName;
        private String unit;
        private BigDecimal quantity;
        private BigDecimal buyingPrice;
        private BigDecimal subtotal;
    }
}
