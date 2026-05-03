package com.example.user.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ConnectionRequest(@NotNull UUID receiverId) {
}
