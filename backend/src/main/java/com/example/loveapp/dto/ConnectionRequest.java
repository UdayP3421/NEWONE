package com.example.loveapp.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ConnectionRequest(@NotNull UUID receiverId) {
}
