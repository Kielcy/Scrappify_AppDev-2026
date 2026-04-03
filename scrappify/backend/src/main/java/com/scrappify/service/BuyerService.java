package com.scrappify.service;

import com.scrappify.dto.BuyerRequest;
import com.scrappify.entity.Buyer;
import com.scrappify.repository.BuyerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BuyerService {

    private final BuyerRepository buyerRepository;

    public List<Buyer> getAll() {
        return buyerRepository.findAll();
    }

    public List<Buyer> getActive() {
        return buyerRepository.findByStatus(Buyer.Status.ACTIVE);
    }

    public Buyer getById(Long id) {
        return buyerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Buyer not found: " + id));
    }

    public Buyer create(BuyerRequest req) {
        Buyer b = Buyer.builder()
                .name(req.getName())
                .phone(req.getPhone())
                .email(req.getEmail())
                .address(req.getAddress())
                .status(Buyer.Status.valueOf(req.getStatus()))
                .build();
        return buyerRepository.save(b);
    }

    public Buyer update(Long id, BuyerRequest req) {
        Buyer b = getById(id);
        b.setName(req.getName());
        b.setPhone(req.getPhone());
        b.setEmail(req.getEmail());
        b.setAddress(req.getAddress());
        b.setStatus(Buyer.Status.valueOf(req.getStatus()));
        return buyerRepository.save(b);
    }

    public void deactivate(Long id) {
        Buyer b = getById(id);
        b.setStatus(Buyer.Status.INACTIVE);
        buyerRepository.save(b);
    }

    public void delete(Long id) {
        buyerRepository.deleteById(id);
    }
}
