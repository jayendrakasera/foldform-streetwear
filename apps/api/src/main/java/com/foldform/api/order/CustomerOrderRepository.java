package com.foldform.api.order;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrderEntity, UUID> {
    List<CustomerOrderEntity> findAllByCustomer_IdOrderByCreatedAtDesc(UUID customerId);
    List<CustomerOrderEntity> findAllByOrderByCreatedAtDesc();
    Optional<CustomerOrderEntity> findByOrderNumberAndCustomer_Id(String orderNumber, UUID customerId);
    boolean existsByOrderNumber(String orderNumber);
    long countByStatus(OrderStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from CustomerOrderEntity o where o.orderNumber = :orderNumber")
    Optional<CustomerOrderEntity> findByOrderNumberForUpdate(@Param("orderNumber") String orderNumber);
}
