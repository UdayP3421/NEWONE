package com.example.user.dto;

import com.example.user.model.UserStatus;

public record UpdateAuthStatusRequest(UserStatus status) {
}
