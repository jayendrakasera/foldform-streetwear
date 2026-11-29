package com.foldform.api.auth;

import java.util.UUID;

public record AuthResponse(
    String accessToken,
    String tokenType,
    long expiresIn,
    UserSummary user
) {
    public record UserSummary(UUID id, String fullName, String email, String role) {
        static UserSummary from(UserAccountEntity account) {
            return new UserSummary(
                account.getId(),
                account.getFullName(),
                account.getEmail(),
                account.getRole().name()
            );
        }
    }

    static AuthResponse from(String token, long expiresIn, UserAccountEntity account) {
        return new AuthResponse(token, "Bearer", expiresIn, UserSummary.from(account));
    }
}
