package com.foldform.api.admin;

import java.math.BigDecimal;

import com.foldform.api.order.OrderStatus;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class AdminRequests {
    private AdminRequests() {}

    public record UpdateOrderStatusRequest(
        @NotNull OrderStatus status,
        @NotBlank @Size(max = 240) String note
    ) {}

    public record StockAdjustmentRequest(
        @Min(0) int quantityOnHand,
        @NotBlank @Size(max = 240) String note
    ) {}

    public record ProductUpdateRequest(
        @NotNull @DecimalMin("0.00") BigDecimal price,
        boolean active,
        @NotBlank @Size(max = 240) String note
    ) {}

    public record CreateAdminRequest(
        @NotBlank @Size(min = 2, max = 100) String fullName,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 12, max = 72) String password
    ) {}

    public record UpdateAdminProfileRequest(
        @NotBlank @Size(min = 2, max = 100) String fullName,
        @NotBlank @Email @Size(max = 254) String email
    ) {}

    public record ChangeAdminPasswordRequest(
        @NotBlank @Size(min = 12, max = 72) String newPassword
    ) {}

    public record SetAdminEnabledRequest(boolean enabled) {}
}
