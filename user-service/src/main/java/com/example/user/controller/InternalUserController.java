package com.example.user.controller;

import com.example.user.dto.CreateUserProfileRequest;
import com.example.user.dto.UserProfileResponse;
import com.example.user.service.UserProfileService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/internal/users")
public class InternalUserController {
    private final UserProfileService service;
    private final String internalToken;

    public InternalUserController(UserProfileService service, @Value("${security.internal-token}") String internalToken) {
        this.service = service;
        this.internalToken = internalToken;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserProfileResponse create(
            @RequestHeader("X-Internal-Token") String token,
            @Valid @RequestBody CreateUserProfileRequest request
    ) {
        if (!internalToken.equals(token)) {
            throw new SecurityException("Invalid internal token");
        }
        return service.create(request);
    }
}
