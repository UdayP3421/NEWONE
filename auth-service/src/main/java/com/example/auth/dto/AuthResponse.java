package com.example.auth.dto;

import com.example.auth.model.Role;
import com.example.auth.model.UserStatus;

import java.time.Instant;
import java.util.UUID;

public record AuthResponse(
        String accessToken,
        String tokenType,
        Instant expiresAt,
        UUID userId,
        String email,
        Role role,
        UserStatus status
) {
}
