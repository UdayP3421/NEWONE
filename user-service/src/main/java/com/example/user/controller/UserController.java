package com.example.user.controller;

import com.example.user.dto.UpdateProfileRequest;
import com.example.user.dto.UserProfileResponse;
import com.example.user.security.CurrentUser;
import com.example.user.service.UserProfileService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping({"/api/users", "/users"})
public class UserController {
    private final UserProfileService service;

    public UserController(UserProfileService service) {
        this.service = service;
    }

    @GetMapping("/me")
    public UserProfileResponse me(@AuthenticationPrincipal CurrentUser currentUser) {
        return service.get(currentUser.id());
    }

    @PatchMapping("/me")
    public UserProfileResponse updateMe(
            @AuthenticationPrincipal CurrentUser currentUser,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return service.update(currentUser.id(), request);
    }

    @GetMapping("/available")
    public List<UserProfileResponse> available(@AuthenticationPrincipal CurrentUser currentUser) {
        return service.findApprovedUsersExcept(currentUser.id());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserProfileResponse> all() {
        return service.findAll();
    }
}
