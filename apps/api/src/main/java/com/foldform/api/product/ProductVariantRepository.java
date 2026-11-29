package com.foldform.api.product;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductVariantRepository extends JpaRepository<ProductVariantEntity, UUID> {
    List<ProductVariantEntity> findAllByProduct_IdAndActiveTrueOrderBySizeAsc(UUID productId);
    List<ProductVariantEntity> findAllByOrderByProduct_NameAscSizeAsc();
    List<ProductVariantEntity> findAllByActiveTrueOrderByProduct_NameAscSizeAsc();

    @Query("select v from ProductVariantEntity v where v.active = true and (v.quantityOnHand - v.quantityReserved) <= :threshold order by (v.quantityOnHand - v.quantityReserved) asc")
    List<ProductVariantEntity> findLowStock(@Param("threshold") int threshold);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from ProductVariantEntity v where v.product.id = :productId and v.size = :size and v.active = true")
    Optional<ProductVariantEntity> findActiveForUpdate(@Param("productId") UUID productId, @Param("size") String size);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from ProductVariantEntity v where v.id = :id")
    Optional<ProductVariantEntity> findByIdForUpdate(@Param("id") UUID id);
}
