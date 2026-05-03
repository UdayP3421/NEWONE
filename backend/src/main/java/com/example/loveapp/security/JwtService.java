package com.example.loveapp.security;

import com.example.loveapp.model.AuthUser;
import com.example.loveapp.model.Role;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {
    private static final int MIN_SECRET_LENGTH = 32;

    private final SecretKey key;
    private final long expirationMinutes;

    public JwtService(
            @Value("${security.jwt.secret}") String secret,
            @Value("${security.jwt.expiration-minutes}") long expirationMinutes
    ) {
        String validatedSecret = validateSecret(secret);
        this.key = Keys.hmacShaKeyFor(validatedSecret.getBytes(StandardCharsets.UTF_8));
        this.expirationMinutes = validateExpiration(expirationMinutes);
    }

    public TokenData generateToken(AuthUser user) {
        Instant issuedAt = Instant.now();
        Instant expiresAt = issuedAt.plus(expirationMinutes, ChronoUnit.MINUTES);
        String token = Jwts.builder()
                .subject(user.getId().toString())
                .claim("email", user.getEmail())
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(issuedAt))
                .expiration(Date.from(expiresAt))
                .signWith(key)
                .compact();
        return new TokenData(token, expiresAt);
    }

    public CurrentUser validateToken(String token) {
        var claims = Jwts.parser()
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
        if (claims.get("email", String.class) == null || claims.get("email", String.class).isBlank()) {
            throw new JwtException("JWT email claim is required");
        }
        if (claims.get("role", String.class) == null || claims.get("role", String.class).isBlank()) {
            throw new JwtException("JWT role claim is required");
        }
        return new CurrentUser(
                UUID.fromString(claims.getSubject()),
                claims.get("email", String.class),
                Role.valueOf(claims.get("role", String.class))
        );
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

    private long validateExpiration(long expirationMinutes) {
        if (expirationMinutes <= 0) {
            throw new IllegalStateException("JWT_EXPIRATION_MINUTES must be greater than zero");
        }
        return expirationMinutes;
    }

    public record TokenData(String value, Instant expiresAt) {
    }
}
