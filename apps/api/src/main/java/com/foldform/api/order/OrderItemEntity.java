package com.foldform.api.order;

import java.math.BigDecimal;
import java.util.UUID;

import com.foldform.api.product.ProductVariantEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "order_items")
public class OrderItemEntity {
    @Id private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private CustomerOrderEntity order;

    @Column(name = "product_id", nullable = false) private UUID productId;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_variant_id", nullable = false)
    private ProductVariantEntity variant;
    @Column(name = "variant_size", nullable = false, length = 16) private String variantSize;
    @Column(name = "product_name", nullable = false, length = 180) private String productName;
    @Column(name = "product_slug", nullable = false, length = 120) private String productSlug;
    @Column(nullable = false, length = 80) private String color;
    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2) private BigDecimal unitPrice;
    @Column(nullable = false) private int quantity;
    @Column(name = "line_total", nullable = false, precision = 10, scale = 2) private BigDecimal lineTotal;

    protected OrderItemEntity() {}

    public OrderItemEntity(UUID id, CustomerOrderEntity order, ProductVariantEntity variant,
        BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {
        this.id = id;
        this.order = order;
        this.variant = variant;
        this.productId = variant.getProduct().getId();
        this.variantSize = variant.getSize();
        this.productName = variant.getProduct().getName();
        this.productSlug = variant.getProduct().getSlug();
        this.color = variant.getColor();
        this.unitPrice = unitPrice;
        this.quantity = quantity;
        this.lineTotal = lineTotal;
    }

    public UUID getId() { return id; }
    public UUID getProductId() { return productId; }
    public ProductVariantEntity getVariant() { return variant; }
    public String getVariantSize() { return variantSize; }
    public String getProductName() { return productName; }
    public String getProductSlug() { return productSlug; }
    public String getColor() { return color; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public int getQuantity() { return quantity; }
    public BigDecimal getLineTotal() { return lineTotal; }
}
