package com.foldform.api.inventory;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryMovementRepository extends JpaRepository<InventoryMovementEntity, UUID> {
    List<InventoryMovementEntity> findTop100ByOrderByCreatedAtDesc();
}
