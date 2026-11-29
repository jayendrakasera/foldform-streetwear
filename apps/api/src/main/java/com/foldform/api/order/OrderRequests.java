package com.foldform.api.order;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class OrderRequests {
    private OrderRequests() {}

    public record CreateOrderRequest(
        @NotEmpty @Size(max = 20) List<@Valid ItemRequest> items,
        @NotBlank @Pattern(regexp = "^[+0-9() .-]{8,24}$") String phone,
        @NotBlank @Size(max = 180) String addressLine1,
        @Size(max = 180) String addressLine2,
        @NotBlank @Size(max = 80) String city,
        @NotBlank @Size(max = 80) String state,
        @NotBlank @Pattern(regexp = "^[A-Za-z0-9 -]{4,16}$") String postalCode,
        @NotBlank @Size(max = 80) String country
    ) {}

    public record ItemRequest(
        @NotNull UUID productId,
        @NotBlank @Size(max = 16) String size,
        @Min(1) @Max(10) int quantity
    ) {}
}
