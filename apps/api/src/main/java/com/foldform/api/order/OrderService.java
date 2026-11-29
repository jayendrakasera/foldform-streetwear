package com.foldform.api.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.foldform.api.auth.UserAccountEntity;
import com.foldform.api.auth.UserAccountRepository;
import com.foldform.api.inventory.InventoryMovementEntity;
import com.foldform.api.inventory.InventoryMovementRepository;
import com.foldform.api.product.ProductRepository;
import com.foldform.api.product.ProductVariantEntity;
import com.foldform.api.product.ProductVariantRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("4000.00");
    private static final BigDecimal STANDARD_SHIPPING_FEE = new BigDecimal("99.00");

    private final CustomerOrderRepository orders;
    private final ProductVariantRepository variants;
    private final UserAccountRepository customers;
    private final InventoryMovementRepository movements;

    public OrderService(CustomerOrderRepository orders, ProductVariantRepository variants,
        UserAccountRepository customers, InventoryMovementRepository movements) {
        this.orders = orders;
        this.variants = variants;
        this.customers = customers;
        this.movements = movements;
    }

    @Transactional
    public OrderResponse create(UUID customerId, OrderRequests.CreateOrderRequest request) {
        UserAccountEntity customer = customers.findById(customerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Customer account not found."));

        Map<String, Integer> quantities = new HashMap<>();
        Map<String, UUID> productIds = new HashMap<>();
        for (OrderRequests.ItemRequest item : request.items()) {
            String size = item.size().trim().toUpperCase();
            String key = item.productId() + "|" + size;
            quantities.merge(key, item.quantity(), Integer::sum);
            productIds.put(key, item.productId());
        }

        if (quantities.values().stream().anyMatch(quantity -> quantity > 10)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Maximum quantity per product size is 10.");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        List<ReservedLine> lines = new ArrayList<>();

        for (Map.Entry<String, Integer> entry : quantities.entrySet()) {
            String[] key = entry.getKey().split("\\|", 2);
            UUID productId = productIds.get(entry.getKey());
            ProductVariantEntity variant = variants.findActiveForUpdate(productId, key[1])
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "The selected size is unavailable. Refresh the product and choose another size."));

            int quantity = entry.getValue();
            if (variant.getAvailableQuantity() < quantity) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only " + variant.getAvailableQuantity() + " units remain for size " + variant.getSize() + ".");
            }

            BigDecimal lineTotal = variant.getProduct().getPrice().multiply(BigDecimal.valueOf(quantity));
            subtotal = subtotal.add(lineTotal);
            lines.add(new ReservedLine(variant, quantity, lineTotal));
        }

        BigDecimal shippingFee = subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
            ? BigDecimal.ZERO : STANDARD_SHIPPING_FEE;
        BigDecimal total = subtotal.add(shippingFee);
        String orderNumber = "FF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        CustomerOrderEntity order = new CustomerOrderEntity(
            UUID.randomUUID(), orderNumber, customer, request.phone().trim(),
            request.addressLine1().trim(), blankToNull(request.addressLine2()),
            request.city().trim(), request.state().trim(),
            request.postalCode().trim().toUpperCase(), request.country().trim(),
            subtotal, shippingFee, total, OrderStatus.AWAITING_PAYMENT, Instant.now()
        );

        for (ReservedLine line : lines) {
            line.variant().reserve(line.quantity());
            order.addItem(line.variant(), line.quantity(), line.lineTotal());
        }

        order = orders.save(order);
        for (ReservedLine line : lines) {
            movements.save(new InventoryMovementEntity(
                line.variant(), order, null, "RESERVE", -line.quantity(),
                "Reserved " + line.quantity() + " unit(s) for order " + orderNumber
            ));
        }
        return OrderResponse.from(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listForCustomer(UUID customerId) {
        return orders.findAllByCustomer_IdOrderByCreatedAtDesc(customerId)
            .stream().map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getForCustomer(UUID customerId, String orderNumber) {
        CustomerOrderEntity order = orders.findByOrderNumberAndCustomer_Id(orderNumber, customerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found."));
        return OrderResponse.from(order);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private record ReservedLine(ProductVariantEntity variant, int quantity, BigDecimal lineTotal) {}
}
