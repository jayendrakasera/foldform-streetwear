package com.foldform.api.admin;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import com.foldform.api.auth.UserAccountEntity;
import com.foldform.api.auth.UserAccountRepository;
import com.foldform.api.inventory.InventoryMovementEntity;
import com.foldform.api.inventory.InventoryMovementRepository;
import com.foldform.api.order.CustomerOrderEntity;
import com.foldform.api.order.CustomerOrderRepository;
import com.foldform.api.order.OrderItemEntity;
import com.foldform.api.order.OrderResponse;
import com.foldform.api.order.OrderStatus;
import com.foldform.api.product.ProductEntity;
import com.foldform.api.product.ProductRepository;
import com.foldform.api.product.ProductVariantEntity;
import com.foldform.api.product.ProductVariantRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminService {
    private static final int LOW_STOCK_THRESHOLD = 5;

    private final CustomerOrderRepository orders;
    private final ProductRepository products;
    private final ProductVariantRepository variants;
    private final UserAccountRepository customers;
    private final InventoryMovementRepository movements;
    private final AdminActivityRepository activity;

    public AdminService(CustomerOrderRepository orders, ProductRepository products,
        ProductVariantRepository variants, UserAccountRepository customers,
        InventoryMovementRepository movements, AdminActivityRepository activity) {
        this.orders = orders;
        this.products = products;
        this.variants = variants;
        this.customers = customers;
        this.movements = movements;
        this.activity = activity;
    }

    @Transactional(readOnly = true)
    public Dashboard dashboard(UUID actorId) {
        requireAdmin(actorId);
        long stockOnHand = variants.findAllByActiveTrueOrderByProduct_NameAscSizeAsc()
            .stream().mapToLong(ProductVariantEntity::getQuantityOnHand).sum();
        long stockReserved = variants.findAllByActiveTrueOrderByProduct_NameAscSizeAsc()
            .stream().mapToLong(ProductVariantEntity::getQuantityReserved).sum();

        return new Dashboard(
            orders.count(),
            orders.countByStatus(OrderStatus.AWAITING_PAYMENT),
            orders.countByStatus(OrderStatus.CONFIRMED),
            orders.countByStatus(OrderStatus.PROCESSING),
            orders.countByStatus(OrderStatus.SHIPPED),
            orders.countByStatus(OrderStatus.DELIVERED),
            orders.countByStatus(OrderStatus.CANCELLED),
            customers.count(),
            products.count(),
            variants.count(),
            variants.findLowStock(LOW_STOCK_THRESHOLD).size(),
            stockOnHand,
            stockReserved,
            stockOnHand - stockReserved
        );
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listOrders(UUID actorId) {
        requireAdmin(actorId);
        return orders.findAllByOrderByCreatedAtDesc().stream().map(OrderResponse::from).toList();
    }

    @Transactional
    public OrderResponse updateOrderStatus(String orderNumber, AdminRequests.UpdateOrderStatusRequest request, UUID actorId) {
        CustomerOrderEntity order = orders.findByOrderNumberForUpdate(orderNumber)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found."));
        OrderStatus current = order.getStatus();
        OrderStatus next = request.status();

        if (current == next) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order already has that status.");
        }
        if (!allowedTransitions().getOrDefault(current, Set.of()).contains(next)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Invalid order transition from " + current + " to " + next + ".");
        }

        UserAccountEntity actor = requireAdmin(actorId);
        if (next == OrderStatus.CANCELLED) {
            releaseReservedStock(order, actor, request.note());
        } else if (next == OrderStatus.DELIVERED) {
            dispatchReservedStock(order, actor, request.note());
        } else if (next == OrderStatus.RETURNED) {
            restockReturnedItems(order, actor, request.note());
        }

        order.updateStatus(next);
        activity.save(new AdminActivityEntity(actor, "ORDER_STATUS_UPDATED", "ORDER",
            order.getOrderNumber(), current + " → " + next + ": " + request.note()));
        return OrderResponse.from(orders.save(order));
    }

    @Transactional(readOnly = true)
    public List<InventoryRow> listInventory(UUID actorId) {
        requireAdmin(actorId);
        return variants.findAllByActiveTrueOrderByProduct_NameAscSizeAsc().stream()
            .map(variant -> new InventoryRow(
                variant.getId(), variant.getProduct().getId(), variant.getProduct().getName(),
                variant.getSku(), variant.getSize(), variant.getColor(),
                variant.getQuantityOnHand(), variant.getQuantityReserved(),
                variant.getAvailableQuantity(), variant.getAvailableQuantity() <= LOW_STOCK_THRESHOLD
            )).toList();
    }

    @Transactional
    public InventoryRow adjustStock(UUID variantId, AdminRequests.StockAdjustmentRequest request, UUID actorId) {
        ProductVariantEntity variant = variants.findByIdForUpdate(variantId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product variant not found."));
        UserAccountEntity actor = requireAdmin(actorId);
        int before = variant.getQuantityOnHand();
        try {
            variant.setQuantityOnHand(request.quantityOnHand());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, exception.getMessage());
        }
        int delta = request.quantityOnHand() - before;
        variants.save(variant);
        movements.save(new InventoryMovementEntity(variant, null, actor, "ADMIN_ADJUSTMENT", delta, request.note()));
        activity.save(new AdminActivityEntity(actor, "STOCK_ADJUSTED", "PRODUCT_VARIANT",
            variant.getSku(), before + " → " + request.quantityOnHand() + ": " + request.note()));
        return new InventoryRow(variant.getId(), variant.getProduct().getId(), variant.getProduct().getName(),
            variant.getSku(), variant.getSize(), variant.getColor(), variant.getQuantityOnHand(),
            variant.getQuantityReserved(), variant.getAvailableQuantity(),
            variant.getAvailableQuantity() <= LOW_STOCK_THRESHOLD);
    }

    @Transactional(readOnly = true)
    public List<ProductRow> listProducts(UUID actorId) {
        requireAdmin(actorId);
        return products.findAllByOrderByCreatedAtDesc().stream()
            .map(product -> new ProductRow(product.getId(), product.getSlug(), product.getName(),
                product.getCategory(), product.getPrice(), product.getColor(), product.getImageUrl(),
                product.isActive()))
            .toList();
    }

    @Transactional
    public ProductRow updateProduct(UUID productId, AdminRequests.ProductUpdateRequest request, UUID actorId) {
        ProductEntity product = products.findById(productId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
        UserAccountEntity actor = requireAdmin(actorId);
        BigDecimal oldPrice = product.getPrice();
        boolean oldActive = product.isActive();
        try {
            product.update(request.price(), request.active());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
        }
        products.save(product);
        activity.save(new AdminActivityEntity(actor, "PRODUCT_UPDATED", "PRODUCT", product.getId().toString(),
            "Price " + oldPrice + " → " + request.price() + "; active " + oldActive + " → " + request.active()
                + ". " + request.note()));
        return new ProductRow(product.getId(), product.getSlug(), product.getName(), product.getCategory(),
            product.getPrice(), product.getColor(), product.getImageUrl(), product.isActive());
    }

    @Transactional(readOnly = true)
    public List<CustomerRow> listCustomers(UUID actorId) {
        requireAdmin(actorId);
        return customers.findTop100ByOrderByCreatedAtDesc().stream()
            .map(customer -> new CustomerRow(customer.getId(), customer.getFullName(),
                customer.getEmail(), customer.getRole().name(), customer.getCreatedAt()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ActivityRow> listActivity(UUID actorId) {
        requireAdmin(actorId);
        return activity.findTop100ByOrderByCreatedAtDesc().stream()
            .map(item -> new ActivityRow(item.getId(), item.getActorName(), item.getAction(),
                item.getTargetType(), item.getTargetId(), item.getDetails(), item.getCreatedAt()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<MovementRow> listMovements(UUID actorId) {
        requireAdmin(actorId);
        return movements.findTop100ByOrderByCreatedAtDesc().stream()
            .map(item -> new MovementRow(item.getId(), item.getVariant().getSku(),
                item.getVariant().getProduct().getName(), item.getVariant().getSize(),
                item.getMovementType(), item.getQuantityDelta(), item.getNote(), item.getCreatedAt()))
            .toList();
    }

    private void releaseReservedStock(CustomerOrderEntity order, UserAccountEntity actor, String note) {
        for (OrderItemEntity item : order.getItems()) {
            ProductVariantEntity variant = variants.findByIdForUpdate(item.getVariant().getId())
                .orElseThrow(() -> new IllegalStateException("Order inventory variant is missing."));
            variant.release(item.getQuantity());
            movements.save(new InventoryMovementEntity(variant, order, actor, "RELEASE", item.getQuantity(),
                "Order cancelled: " + note));
        }
    }

    private void dispatchReservedStock(CustomerOrderEntity order, UserAccountEntity actor, String note) {
        for (OrderItemEntity item : order.getItems()) {
            ProductVariantEntity variant = variants.findByIdForUpdate(item.getVariant().getId())
                .orElseThrow(() -> new IllegalStateException("Order inventory variant is missing."));
            variant.dispatch(item.getQuantity());
            movements.save(new InventoryMovementEntity(variant, order, actor, "SALE",
                -item.getQuantity(), "Order delivered: " + note));
        }
    }

    private void restockReturnedItems(CustomerOrderEntity order, UserAccountEntity actor, String note) {
        for (OrderItemEntity item : order.getItems()) {
            ProductVariantEntity variant = variants.findByIdForUpdate(item.getVariant().getId())
                .orElseThrow(() -> new IllegalStateException("Order inventory variant is missing."));
            variant.restock(item.getQuantity());
            movements.save(new InventoryMovementEntity(variant, order, actor, "RETURN",
                item.getQuantity(), "Order returned: " + note));
        }
    }

    private UserAccountEntity requireAdmin(UUID actorId) {
        UserAccountEntity actor = customers.findById(actorId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Admin account not found."));
        if (actor.getRole() != com.foldform.api.auth.UserRole.ADMIN || !actor.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator privileges are required.");
        }
        return actor;
    }

    private Map<OrderStatus, Set<OrderStatus>> allowedTransitions() {
        return Map.of(
            OrderStatus.AWAITING_PAYMENT, Set.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, Set.of(OrderStatus.PROCESSING, OrderStatus.CANCELLED),
            OrderStatus.PROCESSING, Set.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
            OrderStatus.SHIPPED, Set.of(OrderStatus.DELIVERED),
            OrderStatus.DELIVERED, Set.of(OrderStatus.RETURNED)
        );
    }

    public record Dashboard(long totalOrders, long awaitingPayment, long confirmed,
        long processing, long shipped, long delivered, long cancelled, long customers,
        long products, long variants, long lowStockVariants, long stockOnHand,
        long stockReserved, long stockAvailable) {}

    public record InventoryRow(UUID variantId, UUID productId, String productName, String sku,
        String size, String color, int quantityOnHand, int quantityReserved, int available,
        boolean lowStock) {}

    public record ProductRow(UUID id, String slug, String name, String category, BigDecimal price,
        String color, String imageUrl, boolean active) {}

    public record CustomerRow(UUID id, String fullName, String email, String role, Instant createdAt) {}

    public record ActivityRow(UUID id, String actor, String action, String targetType,
        String targetId, String details, Instant createdAt) {}

    public record MovementRow(UUID id, String sku, String productName, String size,
        String movementType, int quantityDelta, String note, Instant createdAt) {}
}
