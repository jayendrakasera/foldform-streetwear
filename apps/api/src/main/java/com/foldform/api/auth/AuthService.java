package com.foldform.api.auth;

import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;
    private final AuthTokenService tokens;

    public AuthService(UserAccountRepository accounts, PasswordEncoder passwordEncoder, AuthTokenService tokens) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
        this.tokens = tokens;
    }

    @Transactional
    public AuthResponse register(AuthRequests.RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (accounts.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        // Public registration must never accept or assign an administrator role.
        UserAccountEntity account = new UserAccountEntity(
            UUID.randomUUID(), request.fullName().trim(), email,
            passwordEncoder.encode(request.password()), UserRole.CUSTOMER, Instant.now()
        );
        account = accounts.save(account);
        return AuthResponse.from(tokens.issue(account), tokens.getTtlSeconds(), account);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthRequests.LoginRequest request) {
        String email = normalizeEmail(request.email());
        UserAccountEntity account = accounts.findByEmail(email)
            .filter(UserAccountEntity::isEnabled)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passwordEncoder.matches(request.password(), account.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        return AuthResponse.from(tokens.issue(account), tokens.getTtlSeconds(), account);
    }

    @Transactional(readOnly = true)
    public AuthResponse.UserSummary getCurrentUser(UUID id) {
        UserAccountEntity account = accounts.findById(id)
            .filter(UserAccountEntity::isEnabled)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is disabled or unavailable."));
        return AuthResponse.UserSummary.from(account);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
