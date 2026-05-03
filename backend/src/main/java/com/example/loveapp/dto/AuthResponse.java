package com.example.loveapp.dto;

import com.example.loveapp.model.Role;
import com.example.loveapp.model.UserStatus;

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
