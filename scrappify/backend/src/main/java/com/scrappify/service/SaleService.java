package com.scrappify.service;

import com.scrappify.dto.SaleRequest;
import com.scrappify.dto.SaleResponse;
import com.scrappify.entity.Buyer;
import com.scrappify.entity.Material;
import com.scrappify.entity.Sale;
import com.scrappify.entity.SaleItem;
import com.scrappify.entity.StockHistory;
import com.scrappify.repository.MaterialRepository;
import com.scrappify.repository.SaleRepository;
import com.scrappify.repository.StockHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SaleService {

    private final SaleRepository saleRepository;
    private final MaterialRepository materialRepository;
    private final MaterialService materialService;
    private final BuyerService buyerService;
    private final StockHistoryRepository stockHistoryRepository;

    public List<SaleResponse> getAll() {
        return saleRepository.findByStatusOrderByCreatedAtDesc(Sale.Status.ACTIVE)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public SaleResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public SaleResponse create(SaleRequest req) {
        Buyer buyer = buyerService.getById(req.getBuyerId());

        Sale sale = Sale.builder()
                .buyer(buyer)
                .saleDate(req.getSaleDate())
                .notes(req.getNotes())
                .build();

        BigDecimal total = BigDecimal.ZERO;
        for (SaleRequest.SaleItemRequest itemReq : req.getItems()) {
            Material material = materialService.findById(itemReq.getMaterialId());

            if (material.getCurrentStock().compareTo(itemReq.getQuantity()) < 0) {
                throw new IllegalArgumentException(
                        "Insufficient stock for: " + material.getName() +
                        ". Available: " + material.getCurrentStock() + " " + material.getUnit());
            }

            BigDecimal subtotal = itemReq.getSellingPrice().multiply(itemReq.getQuantity());
            total = total.add(subtotal);

            SaleItem item = SaleItem.builder()
                    .sale(sale)
                    .material(material)
                    .quantity(itemReq.getQuantity())
                    .sellingPrice(itemReq.getSellingPrice())
                    .subtotal(subtotal)
                    .build();
            sale.getItems().add(item);

            material.setCurrentStock(material.getCurrentStock().subtract(itemReq.getQuantity()));
            materialRepository.save(material);
            stockHistoryRepository.save(StockHistory.builder()
                    .material(material).quantityChange(itemReq.getQuantity().negate()).type(StockHistory.Type.SALE).build());
        }

        sale.setTotalAmount(total);
        return toResponse(saleRepository.save(sale));
    }

    @Transactional
    public void voidSale(Long id) {
        Sale sale = findById(id);
        // Restore stock
        for (SaleItem item : sale.getItems()) {
            Material m = item.getMaterial();
            m.setCurrentStock(m.getCurrentStock().add(item.getQuantity()));
            materialRepository.save(m);
            stockHistoryRepository.save(StockHistory.builder()
                    .material(m).quantityChange(item.getQuantity()).type(StockHistory.Type.VOID_SALE).build());
        }
        sale.setStatus(Sale.Status.VOID);
        saleRepository.save(sale);
    }

    public Sale findById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Sale not found: " + id));
    }

    public SaleResponse toResponse(Sale s) {
        List<SaleResponse.ItemDto> items = s.getItems().stream().map(i ->
                SaleResponse.ItemDto.builder()
                        .id(i.getId())
                        .materialId(i.getMaterial().getId())
                        .materialName(i.getMaterial().getName())
                        .unit(i.getMaterial().getUnit())
                        .quantity(i.getQuantity())
                        .sellingPrice(i.getSellingPrice())
                        .subtotal(i.getSubtotal())
                        .build()
        ).collect(Collectors.toList());

        return SaleResponse.builder()
                .id(s.getId())
                .buyerId(s.getBuyer().getId())
                .buyerName(s.getBuyer().getName())
                .saleDate(s.getSaleDate())
                .totalAmount(s.getTotalAmount())
                .notes(s.getNotes())
                .status(s.getStatus().name())
                .items(items)
                .createdAt(s.getCreatedAt())
                .build();
    }
}
