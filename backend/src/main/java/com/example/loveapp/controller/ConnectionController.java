package com.example.loveapp.controller;

import com.example.loveapp.dto.ConnectionRequest;
import com.example.loveapp.dto.ConnectionResponse;
import com.example.loveapp.security.CurrentUser;
import com.example.loveapp.service.ConnectionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping({"/api/connections", "/connections"})
public class ConnectionController {
    private final ConnectionService service;

    public ConnectionController(ConnectionService service) {
        this.service = service;
    }

    @PostMapping("/request")
    @ResponseStatus(HttpStatus.CREATED)
    public ConnectionResponse request(
            @AuthenticationPrincipal CurrentUser currentUser,
            @Valid @RequestBody ConnectionRequest request
    ) {
        return service.request(currentUser.id(), request.receiverId());
    }

    @PutMapping("/accept/{id}")
    public ConnectionResponse accept(@AuthenticationPrincipal CurrentUser currentUser, @PathVariable("id") UUID id) {
        return service.accept(currentUser.id(), id);
    }

    @PutMapping("/reject/{id}")
    public ConnectionResponse reject(@AuthenticationPrincipal CurrentUser currentUser, @PathVariable("id") UUID id) {
        return service.reject(currentUser.id(), id);
    }

    @GetMapping
    public List<ConnectionResponse> list(@AuthenticationPrincipal CurrentUser currentUser) {
        return service.list(currentUser.id());
    }
}
