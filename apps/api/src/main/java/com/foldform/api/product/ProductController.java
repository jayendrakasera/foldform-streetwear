package com.foldform.api.product;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {
    private final ProductRepository products;
    private final ProductVariantRepository variants;

    public ProductController(ProductRepository products, ProductVariantRepository variants) {
        this.products = products;
        this.variants = variants;
    }

    @GetMapping
    public List<ProductResponse> listProducts() {
        return products.findAllByActiveTrueOrderByCreatedAtDesc().stream()
            .map(this::toResponse).toList();
    }

    @GetMapping("/{slug}")
    public ProductResponse getProduct(@PathVariable String slug) {
        return products.findBySlugAndActiveTrue(slug)
            .map(this::toResponse)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    private ProductResponse toResponse(ProductEntity product) {
        List<VariantResponse> availableVariants = variants
            .findAllByProduct_IdAndActiveTrueOrderBySizeAsc(product.getId())
            .stream()
            .map(variant -> new VariantResponse(
                variant.getId(), variant.getSku(), variant.getSize(), variant.getColor(),
                variant.getQuantityOnHand(), variant.getQuantityReserved(), variant.getAvailableQuantity()
            ))
            .toList();
        return new ProductResponse(product.getId(), product.getSlug(), product.getName(),
            product.getCategory(), product.getPrice(), product.getColor(),
            product.getImageUrl(), availableVariants);
    }

    public record VariantResponse(UUID id, String sku, String size, String color,
        int quantityOnHand, int quantityReserved, int availableQuantity) {}

    public record ProductResponse(UUID id, String slug, String name, String category,
        BigDecimal price, String color, String imageUrl, List<VariantResponse> variants) {}
}
