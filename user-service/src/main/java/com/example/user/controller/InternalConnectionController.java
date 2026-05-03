package com.example.user.controller;

import com.example.user.dto.ConnectionVisibilityResponse;
import com.example.user.service.ConnectionService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/internal/connections")
public class InternalConnectionController {
    private final ConnectionService service;
    private final String internalToken;

    public InternalConnectionController(ConnectionService service, @Value("${security.internal-token}") String internalToken) {
        this.service = service;
        this.internalToken = internalToken;
    }

    @GetMapping("/{viewerId}/{ownerId}")
    public ConnectionVisibilityResponse connected(
            @RequestHeader("X-Internal-Token") String token,
            @PathVariable("viewerId") UUID viewerId,
            @PathVariable("ownerId") UUID ownerId
    ) {
        validate(token);
        return new ConnectionVisibilityResponse(service.areConnected(viewerId, ownerId));
    }

    @GetMapping("/{userId}/approved-user-ids")
    public List<UUID> approvedUserIds(
            @RequestHeader("X-Internal-Token") String token,
            @PathVariable("userId") UUID userId
    ) {
        validate(token);
        return service.connectedUserIds(userId);
    }

    private void validate(String token) {
        if (!internalToken.equals(token)) {
            throw new SecurityException("Invalid internal token");
        }
    }
}
