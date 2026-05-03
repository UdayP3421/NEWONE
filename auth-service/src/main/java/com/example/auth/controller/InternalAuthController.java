package com.example.auth.controller;

import com.example.auth.dto.UpdateUserStatusRequest;
import com.example.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/internal/auth/users")
public class InternalAuthController {
    private final AuthService authService;
    private final String internalToken;

    public InternalAuthController(AuthService authService, @Value("${services.internal-token}") String internalToken) {
        this.authService = authService;
        this.internalToken = internalToken;
    }

    @PutMapping("/{id}/status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateStatus(
            @RequestHeader("X-Internal-Token") String token,
            @PathVariable("id") UUID id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        if (!internalToken.equals(token)) {
            throw new SecurityException("Invalid internal token");
        }
        authService.updateStatus(id, request.status());
    }
}
