package com.example.user.service;

import com.example.user.client.AuthServiceClient;
import com.example.user.dto.CreateUserProfileRequest;
import com.example.user.dto.UpdateProfileRequest;
import com.example.user.dto.UserProfileResponse;
import com.example.user.model.UserStatus;
import com.example.user.model.UserProfile;
import com.example.user.repository.UserProfileRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class UserProfileService {
    private final UserProfileRepository repository;
    private final AuthServiceClient authServiceClient;

    public UserProfileService(UserProfileRepository repository, AuthServiceClient authServiceClient) {
        this.repository = repository;
        this.authServiceClient = authServiceClient;
    }

    @Transactional
    public UserProfileResponse create(CreateUserProfileRequest request) {
        if (repository.existsById(request.id()) || repository.existsByEmailIgnoreCase(request.email())) {
            throw new IllegalArgumentException("User profile already exists");
        }
        UserProfile profile = new UserProfile(
                request.id(),
                request.email().trim().toLowerCase(),
                request.displayName().trim(),
                request.role(),
                request.status()
        );
        return UserProfileResponse.from(repository.save(profile));
    }

    public UserProfileResponse get(UUID id) {
        return repository.findById(id)
                .map(UserProfileResponse::from)
                .orElseThrow(() -> new IllegalArgumentException("User profile not found"));
    }

    public List<UserProfileResponse> findAll() {
        return repository.findAll().stream()
                .map(UserProfileResponse::from)
                .toList();
    }

    public List<UserProfileResponse> findApprovedUsersExcept(UUID currentUserId) {
        return repository.findByStatusAndIdNot(UserStatus.APPROVED, currentUserId).stream()
                .map(UserProfileResponse::from)
                .toList();
    }

    @Transactional
    public UserProfileResponse update(UUID id, UpdateProfileRequest request) {
        UserProfile profile = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User profile not found"));
        profile.updateDisplayName(request.displayName().trim());
        return UserProfileResponse.from(profile);
    }

    @Transactional
    public UserProfileResponse approve(UUID id) {
        return updateStatus(id, UserStatus.APPROVED);
    }

    @Transactional
    public UserProfileResponse reject(UUID id) {
        return updateStatus(id, UserStatus.REJECTED);
    }

    private UserProfileResponse updateStatus(UUID id, UserStatus status) {
        UserProfile profile = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User profile not found"));
        profile.updateStatus(status);
        try {
            authServiceClient.updateStatus(id, status);
        } catch (RuntimeException ex) {
            throw new IllegalStateException("Unable to sync auth user status", ex);
        }
        return UserProfileResponse.from(profile);
    }
}
