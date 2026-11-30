package com.foldform.api.admin;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import com.foldform.api.auth.UserAccountEntity;
import com.foldform.api.auth.UserAccountRepository;
import com.foldform.api.auth.UserRole;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminAccountService {
    private final UserAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;
    private final AdminActivityRepository activity;

    public AdminAccountService(UserAccountRepository accounts, PasswordEncoder passwordEncoder,
        AdminActivityRepository activity) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
        this.activity = activity;
    }

    @Transactional(readOnly = true)
    public List<AdminAccountRow> list(UUID actorId) {
        requireAdmin(actorId);
        return accounts.findTop100ByRoleOrderByCreatedAtDesc(UserRole.ADMIN).stream()
            .map(AdminAccountRow::from)
            .toList();
    }

    @Transactional
    public AdminAccountRow create(UUID actorId, AdminRequests.CreateAdminRequest request) {
        UserAccountEntity actor = requireAdmin(actorId);
        String email = normalizeEmail(request.email());
        if (accounts.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        UserAccountEntity admin = new UserAccountEntity(
            UUID.randomUUID(), request.fullName().trim(), email,
            passwordEncoder.encode(request.password()), UserRole.ADMIN, Instant.now()
        );
        accounts.save(admin);
        activity.save(new AdminActivityEntity(actor, "ADMIN_CREATED", "ADMIN", admin.getId().toString(),
            "Administrator account created for " + email));
        return AdminAccountRow.from(admin);
    }

    @Transactional
    public AdminAccountRow updateProfile(UUID actorId, UUID adminId,
        AdminRequests.UpdateAdminProfileRequest request) {
        UserAccountEntity actor = requireAdmin(actorId);
        UserAccountEntity target = requireTargetAdmin(adminId);
        String email = normalizeEmail(request.email());
        if (accounts.existsByEmailAndIdNot(email, adminId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That email address is already in use.");
        }
        String before = target.getFullName() + " / " + target.getEmail();
        target.updateAdminProfile(request.fullName().trim(), email);
        accounts.save(target);
        activity.save(new AdminActivityEntity(actor, "ADMIN_PROFILE_UPDATED", "ADMIN", adminId.toString(),
            before + " → " + target.getFullName() + " / " + target.getEmail()));
        return AdminAccountRow.from(target);
    }

    @Transactional
    public void changePassword(UUID actorId, UUID adminId,
        AdminRequests.ChangeAdminPasswordRequest request) {
        UserAccountEntity actor = requireAdmin(actorId);
        UserAccountEntity target = requireTargetAdmin(adminId);
        target.updatePasswordHash(passwordEncoder.encode(request.newPassword()));
        accounts.save(target);
        activity.save(new AdminActivityEntity(actor, "ADMIN_PASSWORD_CHANGED", "ADMIN", adminId.toString(),
            "Administrator password was reset. The password itself is never logged."));
    }

    @Transactional
    public AdminAccountRow setEnabled(UUID actorId, UUID adminId,
        AdminRequests.SetAdminEnabledRequest request) {
        UserAccountEntity actor = requireAdmin(actorId);
        UserAccountEntity target = requireTargetAdmin(adminId);

        if (actorId.equals(adminId) && !request.enabled()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "You cannot deactivate your own administrator account. Ask another administrator to do it.");
        }
        if (!request.enabled() && target.isEnabled()) {
            ensureAnotherActiveAdminRemains(adminId);
        }
        target.setEnabled(request.enabled());
        accounts.save(target);
        activity.save(new AdminActivityEntity(actor,
            request.enabled() ? "ADMIN_REACTIVATED" : "ADMIN_DEACTIVATED",
            "ADMIN", adminId.toString(), "Administrator " + target.getEmail()
                + (request.enabled() ? " was activated." : " was deactivated; sign-in and admin API access are blocked.")));
        return AdminAccountRow.from(target);
    }

    @Transactional
    public AdminAccountRow delete(UUID actorId, UUID adminId) {
        UserAccountEntity actor = requireAdmin(actorId);
        UserAccountEntity target = requireTargetAdmin(adminId);
        if (actorId.equals(adminId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "You cannot remove your own administrator account.");
        }
        if (target.isEnabled()) {
            ensureAnotherActiveAdminRemains(adminId);
            target.setEnabled(false);
            accounts.save(target);
        }
        activity.save(new AdminActivityEntity(actor, "ADMIN_REMOVED", "ADMIN", adminId.toString(),
            "Administrator " + target.getEmail() + " was removed by deactivation. Historical records are preserved."));
        return AdminAccountRow.from(target);
    }

    private void ensureAnotherActiveAdminRemains(UUID targetId) {
        long remaining = accounts.findActiveByRoleForUpdate(UserRole.ADMIN).size();
        UserAccountEntity target = requireTargetAdmin(targetId);
        if (target.isEnabled() && remaining <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "The last active administrator cannot be deactivated or removed. Create another administrator first.");
        }
    }

    private UserAccountEntity requireAdmin(UUID actorId) {
        UserAccountEntity actor = accounts.findById(actorId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Administrator account not found."));
        if (actor.getRole() != UserRole.ADMIN || !actor.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "An active administrator account is required.");
        }
        return actor;
    }

    private UserAccountEntity requireTargetAdmin(UUID adminId) {
        UserAccountEntity target = accounts.findById(adminId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Administrator account not found."));
        if (target.getRole() != UserRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Administrator account not found.");
        }
        return target;
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public record AdminAccountRow(UUID id, String fullName, String email,
        String role, boolean enabled, Instant createdAt) {
        static AdminAccountRow from(UserAccountEntity account) {
            return new AdminAccountRow(account.getId(), account.getFullName(),
                account.getEmail(), account.getRole().name(), account.isEnabled(), account.getCreatedAt());
        }
    }
}
