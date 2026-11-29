package com.foldform.api.order;

public enum OrderStatus {
    AWAITING_PAYMENT,
    CONFIRMED,
    PROCESSING,
    SHIPPED,
    DELIVERED,
    CANCELLED,
    RETURNED,
    FULFILLED
}
