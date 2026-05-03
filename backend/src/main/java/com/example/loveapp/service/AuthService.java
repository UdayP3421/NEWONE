package com.example.loveapp.service;

import com.example.loveapp.dto.AuthResponse;
import com.example.loveapp.dto.CreateUserProfileRequest;
import com.example.loveapp.dto.LoginRequest;
import com.example.loveapp.dto.SignupRequest;
import com.example.loveapp.model.AuthUser;
import com.example.loveapp.model.Role;
import com.example.loveapp.model.UserStatus;
import com.example.loveapp.repository.AuthUserRepository;
import com.example.loveapp.security.JwtService;
import jakarta.transaction.Transactional;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {
    private final AuthUserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserProfileService userProfileService;

    public AuthService(
            AuthUserRepository repository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            UserProfileService userProfileService
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userProfileService = userProfileService;
    }

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        String email = normalizeEmail(request.email());
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Email is already registered");
        }

        AuthUser user = new AuthUser(UUID.randomUUID(), email, passwordEncoder.encode(request.password()), Role.USER);
        repository.saveAndFlush(user);
        userProfileService.create(new CreateUserProfileRequest(
                user.getId(),
                user.getEmail(),
                request.displayName().trim(),
                user.getRole(),
                user.getStatus()
        ));
        return pendingResponseFor(user);
    }

    public AuthResponse login(LoginRequest request) {
        AuthUser user = repository.findByEmailIgnoreCase(normalizeEmail(request.email()))
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!user.isEnabled() || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }
        if (user.getStatus() == UserStatus.PENDING) {
            throw new IllegalStateException("Waiting for admin approval");
        }
        if (user.getStatus() == UserStatus.REJECTED) {
            throw new IllegalStateException("Your account was rejected by an admin");
        }
        return responseFor(user);
    }

    @Transactional
    public void updateStatus(UUID userId, UserStatus status) {
        AuthUser user = repository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Auth user not found"));
        user.updateStatus(status);
    }

    private AuthResponse responseFor(AuthUser user) {
        JwtService.TokenData token = jwtService.generateToken(user);
        return new AuthResponse(token.value(), "Bearer", token.expiresAt(), user.getId(), user.getEmail(), user.getRole(), user.getStatus());
    }

    private AuthResponse pendingResponseFor(AuthUser user) {
        return new AuthResponse(null, "Bearer", null, user.getId(), user.getEmail(), user.getRole(), user.getStatus());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
