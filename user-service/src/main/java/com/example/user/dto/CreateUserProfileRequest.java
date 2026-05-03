package com.example.user.dto;

import com.example.user.model.Role;
import com.example.user.model.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateUserProfileRequest(
        @NotNull UUID id,
        @Email @NotBlank String email,
        @NotBlank @Size(max = 120) String displayName,
        @NotNull Role role,
        @NotNull UserStatus status
) {
}
