package com.foldform.api.auth;

import java.time.Instant;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

@Service
public class AuthTokenService {
    private final JwtEncoder encoder;
    private final long ttlSeconds;

    public AuthTokenService(
        JwtEncoder encoder,
        @Value("${app.jwt.ttl-seconds:3600}") long ttlSeconds
    ) {
        this.encoder = encoder;
        this.ttlSeconds = ttlSeconds;
    }

    public String issue(UserAccountEntity account) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer("foldform")
            .issuedAt(now)
            .expiresAt(now.plusSeconds(ttlSeconds))
            .subject(account.getId().toString())
            .claim("email", account.getEmail())
            .claim("name", account.getFullName())
            .claim("role", account.getRole().name())
            .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public long getTtlSeconds() {
        return ttlSeconds;
    }
}
