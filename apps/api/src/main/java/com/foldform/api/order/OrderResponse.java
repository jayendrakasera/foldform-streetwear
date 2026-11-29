package com.foldform.api.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderResponse(
    UUID id,
    String orderNumber,
    String status,
    String paymentStatus,
    BigDecimal subtotal,
    BigDecimal shippingFee,
    BigDecimal total,
    Instant createdAt,
    DeliveryAddress deliveryAddress,
    List<Item> items
) {
    public record DeliveryAddress(String recipientName, String email, String phone,
        String addressLine1, String addressLine2, String city, String state,
        String postalCode, String country) {}

    public record Item(UUID productId, String productName, String productSlug,
        String color, String size, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {}

    public static OrderResponse from(CustomerOrderEntity order) {
        DeliveryAddress address = new DeliveryAddress(
            order.getCustomerName(), order.getCustomerEmail(), order.getPhone(),
            order.getAddressLine1(), order.getAddressLine2(), order.getCity(),
            order.getState(), order.getPostalCode(), order.getCountry()
        );
        List<Item> items = order.getItems().stream()
            .map(item -> new Item(
                item.getProductId(), item.getProductName(), item.getProductSlug(),
                item.getColor(), item.getVariantSize(), item.getUnitPrice(),
                item.getQuantity(), item.getLineTotal()
            )).toList();

        return new OrderResponse(order.getId(), order.getOrderNumber(),
            order.getStatus().name(), order.getPaymentStatus(), order.getSubtotal(),
            order.getShippingFee(), order.getTotal(), order.getCreatedAt(), address, items);
    }
}
