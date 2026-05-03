package com.example.loveapp.security;

import com.example.loveapp.model.Role;

import java.util.UUID;

public record CurrentUser(UUID id, String email, Role role) {
    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}
