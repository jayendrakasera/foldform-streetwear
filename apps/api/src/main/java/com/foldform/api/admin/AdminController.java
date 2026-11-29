package com.foldform.api.admin;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import com.foldform.api.order.OrderResponse;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public AdminService.Dashboard dashboard() { return adminService.dashboard(); }

    @GetMapping("/orders")
    public List<OrderResponse> orders() { return adminService.listOrders(); }

    @PatchMapping("/orders/{orderNumber}/status")
    public OrderResponse updateOrderStatus(@AuthenticationPrincipal Jwt jwt,
        @PathVariable String orderNumber,
        @Valid @RequestBody AdminRequests.UpdateOrderStatusRequest request) {
        return adminService.updateOrderStatus(orderNumber, request, actorId(jwt));
    }

    @GetMapping("/inventory")
    public List<AdminService.InventoryRow> inventory() { return adminService.listInventory(); }

    @PatchMapping("/inventory/{variantId}")
    public AdminService.InventoryRow adjustStock(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID variantId,
        @Valid @RequestBody AdminRequests.StockAdjustmentRequest request) {
        return adminService.adjustStock(variantId, request, actorId(jwt));
    }

    @GetMapping("/products")
    public List<AdminService.ProductRow> products() { return adminService.listProducts(); }

    @PatchMapping("/products/{productId}")
    public AdminService.ProductRow updateProduct(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID productId,
        @Valid @RequestBody AdminRequests.ProductUpdateRequest request) {
        return adminService.updateProduct(productId, request, actorId(jwt));
    }

    @GetMapping("/customers")
    public List<AdminService.CustomerRow> customers() { return adminService.listCustomers(); }

    @GetMapping("/activity")
    public List<AdminService.ActivityRow> activity() { return adminService.listActivity(); }

    @GetMapping("/inventory/movements")
    public List<AdminService.MovementRow> movements() { return adminService.listMovements(); }

    private UUID actorId(Jwt jwt) {
        try {
            return UUID.fromString(jwt.getSubject());
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin token.");
        }
    }
}
