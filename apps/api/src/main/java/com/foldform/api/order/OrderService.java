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
import com.foldform.api.product.ProductEntity;
import com.foldform.api.product.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("4000.00");
    private static final BigDecimal STANDARD_SHIPPING_FEE = new BigDecimal("99.00");

    private final CustomerOrderRepository orders;
    private final ProductRepository products;
    private final UserAccountRepository customers;

    public OrderService(
        CustomerOrderRepository orders,
        ProductRepository products,
        UserAccountRepository customers
    ) {
        this.orders = orders;
        this.products = products;
        this.customers = customers;
    }

    @Transactional
    public OrderResponse create(UUID customerId, OrderRequests.CreateOrderRequest request) {
        UserAccountEntity customer = customers.findById(customerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Customer account not found."));

        Map<UUID, Integer> quantities = new HashMap<>();
        for (OrderRequests.ItemRequest item : request.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        if (quantities.values().stream().anyMatch(quantity -> quantity > 10)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Maximum quantity per product is 10.");
        }

        Map<UUID, ProductEntity> activeProducts = new HashMap<>();
        products.findAllByActiveTrueOrderByCreatedAtDesc()
            .forEach(product -> activeProducts.put(product.getId(), product));

        if (!activeProducts.keySet().containsAll(quantities.keySet())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more products are unavailable. Refresh your bag and try again.");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        List<ProductLine> lines = new ArrayList<>();

        for (Map.Entry<UUID, Integer> entry : quantities.entrySet()) {
            ProductEntity product = activeProducts.get(entry.getKey());
            int quantity = entry.getValue();
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(quantity));
            subtotal = subtotal.add(lineTotal);
            lines.add(new ProductLine(product, quantity, lineTotal));
        }

        BigDecimal shippingFee = subtotal.compareTo(FREE_SHIPPING_THRESHOLD) > 0
            ? BigDecimal.ZERO
            : STANDARD_SHIPPING_FEE;
        BigDecimal total = subtotal.add(shippingFee);

        String orderNumber = "FF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        CustomerOrderEntity order = new CustomerOrderEntity(
            UUID.randomUUID(),
            orderNumber,
            customer,
            request.phone().trim(),
            request.addressLine1().trim(),
            blankToNull(request.addressLine2()),
            request.city().trim(),
            request.state().trim(),
            request.postalCode().trim().toUpperCase(),
            request.country().trim(),
            subtotal,
            shippingFee,
            total,
            OrderStatus.AWAITING_PAYMENT,
            Instant.now()
        );

        for (ProductLine line : lines) {
            ProductEntity product = line.product();
            order.addItem(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getColor(),
                product.getPrice(),
                line.quantity(),
                line.lineTotal()
            );
        }

        return OrderResponse.from(orders.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listForCustomer(UUID customerId) {
        return orders.findAllByCustomer_IdOrderByCreatedAtDesc(customerId)
            .stream()
            .map(OrderResponse::from)
            .toList();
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

    private record ProductLine(ProductEntity product, int quantity, BigDecimal lineTotal) {}
}
