package com.example.auth.dto;

import com.example.auth.model.Role;
import com.example.auth.model.UserStatus;

import java.util.UUID;

public record CreateUserProfileRequest(
        UUID id,
        String email,
        String displayName,
        Role role,
        UserStatus status
) {
}
