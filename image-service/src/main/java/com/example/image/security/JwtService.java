package com.example.image.security;

import com.example.image.model.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {
    private static final int MIN_SECRET_LENGTH = 32;

    private final SecretKey key;

    public JwtService(@Value("${security.jwt.secret}") String secret) {
        String validatedSecret = validateSecret(secret);
        this.key = Keys.hmacShaKeyFor(validatedSecret.getBytes(StandardCharsets.UTF_8));
    }

    public CurrentUser validateToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        if (claims.getSubject() == null || claims.getSubject().isBlank()) {
            throw new JwtException("JWT subject is required");
        }
        if (claims.getExpiration() == null) {
            throw new JwtException("JWT expiration is required");
        }
        if (claims.getExpiration().before(Date.from(Instant.now()))) {
            throw new JwtException("JWT is expired");
        }

        String email = claims.get("email", String.class);
        if (email == null || email.isBlank()) {
            throw new JwtException("JWT email claim is required");
        }
        String roleValue = claims.get("role", String.class);
        if (roleValue == null || roleValue.isBlank()) {
            throw new JwtException("JWT role claim is required");
        }
        return new CurrentUser(UUID.fromString(claims.getSubject()), email, Role.valueOf(roleValue));
    }

    private String validateSecret(String secret) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("JWT_SECRET environment variable is required and must be at least 32 characters long");
        }
        String trimmed = secret.trim();
        if (trimmed.length() < MIN_SECRET_LENGTH) {
            throw new IllegalStateException("JWT_SECRET must be at least 32 characters long");
        }
        return trimmed;
    }
}
