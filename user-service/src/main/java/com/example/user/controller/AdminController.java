package com.example.user.controller;

import com.example.user.dto.UserProfileResponse;
import com.example.user.service.UserProfileService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping({"/api/admin", "/admin"})
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final UserProfileService service;

    public AdminController(UserProfileService service) {
        this.service = service;
    }

    @GetMapping("/users")
    public List<UserProfileResponse> users() {
        return service.findAll();
    }

    @PutMapping("/approve/{id}")
    public UserProfileResponse approve(@PathVariable("id") UUID id) {
        return service.approve(id);
    }

    @PutMapping("/reject/{id}")
    public UserProfileResponse reject(@PathVariable("id") UUID id) {
        return service.reject(id);
    }
}
