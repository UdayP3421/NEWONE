package com.example.user.security;

import com.example.user.model.Role;

import java.util.UUID;

public record CurrentUser(UUID id, String email, Role role) {
}
