package com.scrappify.service;

import com.scrappify.dto.PurchaseRequest;
import com.scrappify.dto.PurchaseResponse;
import com.scrappify.entity.Material;
import com.scrappify.entity.Purchase;
import com.scrappify.entity.PurchaseItem;
import com.scrappify.entity.StockHistory;
import com.scrappify.repository.MaterialRepository;
import com.scrappify.repository.PurchaseRepository;
import com.scrappify.repository.StockHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final MaterialRepository materialRepository;
    private final MaterialService materialService;
    private final StockHistoryRepository stockHistoryRepository;

    public List<PurchaseResponse> getAll() {
        return purchaseRepository.findByStatusOrderByCreatedAtDesc(Purchase.Status.ACTIVE)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public PurchaseResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public PurchaseResponse create(PurchaseRequest req) {
        Purchase purchase = Purchase.builder()
                .sellerName(req.getSellerName())
                .purchaseDate(req.getPurchaseDate())
                .notes(req.getNotes())
                .build();

        BigDecimal total = BigDecimal.ZERO;
        for (PurchaseRequest.PurchaseItemRequest itemReq : req.getItems()) {
            Material material = materialService.findById(itemReq.getMaterialId());
            BigDecimal subtotal = itemReq.getBuyingPrice().multiply(itemReq.getQuantity());
            total = total.add(subtotal);

            PurchaseItem item = PurchaseItem.builder()
                    .purchase(purchase)
                    .material(material)
                    .quantity(itemReq.getQuantity())
                    .buyingPrice(itemReq.getBuyingPrice())
                    .subtotal(subtotal)
                    .build();
            purchase.getItems().add(item);

            material.setCurrentStock(material.getCurrentStock().add(itemReq.getQuantity()));
            materialRepository.save(material);
            stockHistoryRepository.save(StockHistory.builder()
                    .material(material).quantityChange(itemReq.getQuantity()).type(StockHistory.Type.BUY).build());
        }

        purchase.setTotalAmount(total);
        return toResponse(purchaseRepository.save(purchase));
    }

    @Transactional
    public PurchaseResponse update(Long id, PurchaseRequest req) {
        Purchase purchase = findById(id);

        // Reverse stock for old items
        for (PurchaseItem item : purchase.getItems()) {
            Material m = item.getMaterial();
            m.setCurrentStock(m.getCurrentStock().subtract(item.getQuantity()));
            materialRepository.save(m);
            stockHistoryRepository.save(StockHistory.builder()
                    .material(m).quantityChange(item.getQuantity().negate()).type(StockHistory.Type.VOID_BUY).build());
        }
        purchase.getItems().clear();

        purchase.setSellerName(req.getSellerName());
        purchase.setPurchaseDate(req.getPurchaseDate());
        purchase.setNotes(req.getNotes());

        BigDecimal total = BigDecimal.ZERO;
        for (PurchaseRequest.PurchaseItemRequest itemReq : req.getItems()) {
            Material material = materialService.findById(itemReq.getMaterialId());
            BigDecimal subtotal = itemReq.getBuyingPrice().multiply(itemReq.getQuantity());
            total = total.add(subtotal);

            PurchaseItem item = PurchaseItem.builder()
                    .purchase(purchase).material(material)
                    .quantity(itemReq.getQuantity()).buyingPrice(itemReq.getBuyingPrice()).subtotal(subtotal)
                    .build();
            purchase.getItems().add(item);

            material.setCurrentStock(material.getCurrentStock().add(itemReq.getQuantity()));
            materialRepository.save(material);
            stockHistoryRepository.save(StockHistory.builder()
                    .material(material).quantityChange(itemReq.getQuantity()).type(StockHistory.Type.BUY).build());
        }

        purchase.setTotalAmount(total);
        return toResponse(purchaseRepository.save(purchase));
    }

    @Transactional
    public void voidPurchase(Long id) {
        Purchase purchase = findById(id);
        for (PurchaseItem item : purchase.getItems()) {
            Material m = item.getMaterial();
            m.setCurrentStock(m.getCurrentStock().subtract(item.getQuantity()));
            materialRepository.save(m);
            stockHistoryRepository.save(StockHistory.builder()
                    .material(m).quantityChange(item.getQuantity().negate()).type(StockHistory.Type.VOID_BUY).build());
        }
        purchase.setStatus(Purchase.Status.VOID);
        purchaseRepository.save(purchase);
    }

    public Purchase findById(Long id) {
        return purchaseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Purchase not found: " + id));
    }

    public PurchaseResponse toResponse(Purchase p) {
        List<PurchaseResponse.ItemDto> items = p.getItems().stream().map(i ->
                PurchaseResponse.ItemDto.builder()
                        .id(i.getId())
                        .materialId(i.getMaterial().getId())
                        .materialName(i.getMaterial().getName())
                        .unit(i.getMaterial().getUnit())
                        .quantity(i.getQuantity())
                        .buyingPrice(i.getBuyingPrice())
                        .subtotal(i.getSubtotal())
                        .build()
        ).collect(Collectors.toList());

        return PurchaseResponse.builder()
                .id(p.getId())
                .sellerName(p.getSellerName())
                .purchaseDate(p.getPurchaseDate())
                .totalAmount(p.getTotalAmount())
                .notes(p.getNotes())
                .status(p.getStatus().name())
                .items(items)
                .createdAt(p.getCreatedAt())
                .build();
    }
}
