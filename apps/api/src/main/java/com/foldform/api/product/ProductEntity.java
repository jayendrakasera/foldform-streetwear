package com.foldform.api.product;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "products")
public class ProductEntity {
    @Id private UUID id;
    @Column(nullable = false, unique = true, length = 120) private String slug;
    @Column(nullable = false, length = 180) private String name;
    @Column(nullable = false, length = 60) private String category;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal price;
    @Column(nullable = false, length = 80) private String color;
    @Column(name = "image_url", nullable = false, length = 1000) private String imageUrl;
    @Column(nullable = false) private boolean active = true;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    protected ProductEntity() {}

    public UUID getId() { return id; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public BigDecimal getPrice() { return price; }
    public String getColor() { return color; }
    public String getImageUrl() { return imageUrl; }
    public boolean isActive() { return active; }
    public Instant getCreatedAt() { return createdAt; }

    public void update(BigDecimal price, boolean active) {
        if (price == null || price.signum() < 0) throw new IllegalArgumentException("Price cannot be negative.");
        this.price = price;
        this.active = active;
    }
}
