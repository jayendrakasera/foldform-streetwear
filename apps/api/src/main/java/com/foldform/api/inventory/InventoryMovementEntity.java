package com.foldform.api.inventory;

import java.time.Instant;
import java.util.UUID;

import com.foldform.api.auth.UserAccountEntity;
import com.foldform.api.order.CustomerOrderEntity;
import com.foldform.api.product.ProductVariantEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "inventory_movements")
public class InventoryMovementEntity {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_variant_id", nullable = false)
    private ProductVariantEntity variant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private CustomerOrderEntity order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actor_user_id")
    private UserAccountEntity actor;

    @Column(name = "movement_type", nullable = false, length = 32)
    private String movementType;

    @Column(name = "quantity_delta", nullable = false)
    private int quantityDelta;

    @Column(length = 240)
    private String note;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected InventoryMovementEntity() {}

    public InventoryMovementEntity(ProductVariantEntity variant, CustomerOrderEntity order,
        UserAccountEntity actor, String movementType, int quantityDelta, String note) {
        this.id = UUID.randomUUID();
        this.variant = variant;
        this.order = order;
        this.actor = actor;
        this.movementType = movementType;
        this.quantityDelta = quantityDelta;
        this.note = note;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public ProductVariantEntity getVariant() { return variant; }
    public CustomerOrderEntity getOrder() { return order; }
    public UserAccountEntity getActor() { return actor; }
    public String getMovementType() { return movementType; }
    public int getQuantityDelta() { return quantityDelta; }
    public String getNote() { return note; }
    public Instant getCreatedAt() { return createdAt; }
}
