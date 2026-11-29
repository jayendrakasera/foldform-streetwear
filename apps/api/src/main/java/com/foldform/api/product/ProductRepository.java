package com.foldform.api.product;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<ProductEntity, UUID> {
    List<ProductEntity> findAllByActiveTrueOrderByCreatedAtDesc();
    List<ProductEntity> findAllByOrderByCreatedAtDesc();
    Optional<ProductEntity> findBySlugAndActiveTrue(String slug);
}
