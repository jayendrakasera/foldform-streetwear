package com.foldform.api.admin;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import com.foldform.api.order.OrderResponse;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final AdminService adminService;
    private final AdminAccountService adminAccountService;

    public AdminController(AdminService adminService, AdminAccountService adminAccountService) {
        this.adminService = adminService;
        this.adminAccountService = adminAccountService;
    }

    @GetMapping("/dashboard")
    public AdminService.Dashboard dashboard(@AuthenticationPrincipal Jwt jwt) {
        return adminService.dashboard(actorId(jwt));
    }

    @GetMapping("/orders")
    public List<OrderResponse> orders(@AuthenticationPrincipal Jwt jwt) {
        return adminService.listOrders(actorId(jwt));
    }

    @PatchMapping("/orders/{orderNumber}/status")
    public OrderResponse updateOrderStatus(@AuthenticationPrincipal Jwt jwt,
        @PathVariable String orderNumber,
        @Valid @RequestBody AdminRequests.UpdateOrderStatusRequest request) {
        return adminService.updateOrderStatus(orderNumber, request, actorId(jwt));
    }

    @GetMapping("/inventory")
    public List<AdminService.InventoryRow> inventory(@AuthenticationPrincipal Jwt jwt) {
        return adminService.listInventory(actorId(jwt));
    }

    @PatchMapping("/inventory/{variantId}")
    public AdminService.InventoryRow adjustStock(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID variantId,
        @Valid @RequestBody AdminRequests.StockAdjustmentRequest request) {
        return adminService.adjustStock(variantId, request, actorId(jwt));
    }

    @GetMapping("/products")
    public List<AdminService.ProductRow> products(@AuthenticationPrincipal Jwt jwt) {
        return adminService.listProducts(actorId(jwt));
    }

    @PatchMapping("/products/{productId}")
    public AdminService.ProductRow updateProduct(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID productId,
        @Valid @RequestBody AdminRequests.ProductUpdateRequest request) {
        return adminService.updateProduct(productId, request, actorId(jwt));
    }

    @GetMapping("/customers")
    public List<AdminService.CustomerRow> customers(@AuthenticationPrincipal Jwt jwt) {
        return adminService.listCustomers(actorId(jwt));
    }

    @GetMapping("/activity")
    public List<AdminService.ActivityRow> activity(@AuthenticationPrincipal Jwt jwt) {
        return adminService.listActivity(actorId(jwt));
    }

    @GetMapping("/inventory/movements")
    public List<AdminService.MovementRow> movements(@AuthenticationPrincipal Jwt jwt) {
        return adminService.listMovements(actorId(jwt));
    }

    @GetMapping("/admins")
    public List<AdminAccountService.AdminAccountRow> admins(@AuthenticationPrincipal Jwt jwt) {
        return adminAccountService.list(actorId(jwt));
    }

    @PostMapping("/admins")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminAccountService.AdminAccountRow createAdmin(@AuthenticationPrincipal Jwt jwt,
        @Valid @RequestBody AdminRequests.CreateAdminRequest request) {
        return adminAccountService.create(actorId(jwt), request);
    }

    @PatchMapping("/admins/{adminId}")
    public AdminAccountService.AdminAccountRow updateAdmin(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID adminId,
        @Valid @RequestBody AdminRequests.UpdateAdminProfileRequest request) {
        return adminAccountService.updateProfile(actorId(jwt), adminId, request);
    }

    @PatchMapping("/admins/{adminId}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeAdminPassword(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID adminId,
        @Valid @RequestBody AdminRequests.ChangeAdminPasswordRequest request) {
        adminAccountService.changePassword(actorId(jwt), adminId, request);
    }

    @PatchMapping("/admins/{adminId}/enabled")
    public AdminAccountService.AdminAccountRow setAdminEnabled(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID adminId,
        @Valid @RequestBody AdminRequests.SetAdminEnabledRequest request) {
        return adminAccountService.setEnabled(actorId(jwt), adminId, request);
    }

    @DeleteMapping("/admins/{adminId}")
    public AdminAccountService.AdminAccountRow deleteAdmin(@AuthenticationPrincipal Jwt jwt,
        @PathVariable UUID adminId) {
        return adminAccountService.delete(actorId(jwt), adminId);
    }

    private UUID actorId(Jwt jwt) {
        try {
            return UUID.fromString(jwt.getSubject());
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin token.");
        }
    }
}
