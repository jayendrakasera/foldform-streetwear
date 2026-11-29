package com.foldform.api.product;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "product_variants")
public class ProductVariantEntity {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private ProductEntity product;

    @Column(nullable = false, unique = true, length = 64)
    private String sku;

    @Column(nullable = false, length = 16)
    private String size;

    @Column(nullable = false, length = 80)
    private String color;

    @Column(name = "quantity_on_hand", nullable = false)
    private int quantityOnHand;

    @Column(name = "quantity_reserved", nullable = false)
    private int quantityReserved;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "is_default", nullable = false)
    private boolean defaultVariant;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    private long version;

    protected ProductVariantEntity() {}

    public UUID getId() { return id; }
    public ProductEntity getProduct() { return product; }
    public String getSku() { return sku; }
    public String getSize() { return size; }
    public String getColor() { return color; }
    public int getQuantityOnHand() { return quantityOnHand; }
    public int getQuantityReserved() { return quantityReserved; }
    public int getAvailableQuantity() { return quantityOnHand - quantityReserved; }
    public boolean isActive() { return active; }
    public boolean isDefaultVariant() { return defaultVariant; }

    public void reserve(int quantity) {
        if (quantity < 1 || quantity > getAvailableQuantity()) {
            throw new IllegalArgumentException("Insufficient available stock for SKU " + sku + ".");
        }
        quantityReserved += quantity;
        updatedAt = Instant.now();
    }

    public void release(int quantity) {
        if (quantity < 1 || quantity > quantityReserved) {
            throw new IllegalStateException("Cannot release more stock than is reserved.");
        }
        quantityReserved -= quantity;
        updatedAt = Instant.now();
    }

    public void dispatch(int quantity) {
        if (quantity < 1 || quantity > quantityReserved || quantity > quantityOnHand) {
            throw new IllegalStateException("Cannot dispatch unavailable stock.");
        }
        quantityReserved -= quantity;
        quantityOnHand -= quantity;
        updatedAt = Instant.now();
    }

    public void restock(int quantity) {
        if (quantity < 1) throw new IllegalArgumentException("Restock quantity must be positive.");
        quantityOnHand += quantity;
        updatedAt = Instant.now();
    }

    public void setQuantityOnHand(int quantity) {
        if (quantity < quantityReserved) {
            throw new IllegalArgumentException("On-hand stock cannot be lower than already reserved stock.");
        }
        if (quantity < 0) throw new IllegalArgumentException("Stock cannot be negative.");
        quantityOnHand = quantity;
        updatedAt = Instant.now();
    }
}
