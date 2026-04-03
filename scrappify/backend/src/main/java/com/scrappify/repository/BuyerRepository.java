package com.scrappify.repository;

import com.scrappify.entity.Buyer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BuyerRepository extends JpaRepository<Buyer, Long> {
    List<Buyer> findByStatus(Buyer.Status status);
    List<Buyer> findByNameContainingIgnoreCase(String name);
}
