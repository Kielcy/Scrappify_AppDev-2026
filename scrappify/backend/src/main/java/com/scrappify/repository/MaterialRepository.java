package com.scrappify.repository;

import com.scrappify.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByNameContainingIgnoreCase(String name);
    List<Material> findByCategoryIgnoreCase(String category);
    List<Material> findByStatus(Material.Status status);

    @Query("SELECT DISTINCT m.category FROM Material m ORDER BY m.category")
    List<String> findAllCategories();
}
