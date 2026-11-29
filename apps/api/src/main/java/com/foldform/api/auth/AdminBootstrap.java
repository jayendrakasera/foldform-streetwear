package com.foldform.api.auth;

import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminBootstrap implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;

    public AdminBootstrap(UserAccountRepository accounts, PasswordEncoder passwordEncoder,
        @Value("${app.admin.email:}") String email, @Value("${app.admin.password:}") String password) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
        this.email = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        this.password = password == null ? "" : password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (email.isBlank() && password.isBlank()) {
            log.info("Admin bootstrap skipped; APP_ADMIN_EMAIL and APP_ADMIN_PASSWORD are not configured.");
            return;
        }
        if (email.isBlank() || password.length() < 12) {
            throw new IllegalStateException("Set both APP_ADMIN_EMAIL and APP_ADMIN_PASSWORD (at least 12 characters).");
        }
        var existing = accounts.findByEmail(email);
        if (existing.isPresent()) {
            if (existing.get().getRole() != UserRole.ADMIN) {
                throw new IllegalStateException("APP_ADMIN_EMAIL already belongs to a CUSTOMER account. Use a separate admin email.");
            }
            log.info("Configured administrator account is ready.");
            return;
        }
        accounts.save(new UserAccountEntity(UUID.randomUUID(), "FOLD/FORM Administrator",
            email, passwordEncoder.encode(password), UserRole.ADMIN, Instant.now()));
        log.info("Bootstrapped the configured FOLD/FORM administrator account.");
    }
}
