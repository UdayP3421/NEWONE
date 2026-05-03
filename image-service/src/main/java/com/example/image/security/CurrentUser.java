package com.example.image.security;

import com.example.image.model.Role;

import java.util.UUID;

public record CurrentUser(UUID id, String email, Role role) {
    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}
