package com.foldform.api.order;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrderEntity, UUID> {
    List<CustomerOrderEntity> findAllByCustomer_IdOrderByCreatedAtDesc(UUID customerId);
    Optional<CustomerOrderEntity> findByOrderNumberAndCustomer_Id(String orderNumber, UUID customerId);
    boolean existsByOrderNumber(String orderNumber);
}
