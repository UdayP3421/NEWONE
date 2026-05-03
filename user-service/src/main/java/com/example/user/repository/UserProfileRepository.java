package com.example.user.repository;

import com.example.user.model.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;
import java.util.List;
import com.example.user.model.UserStatus;

public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {
    boolean existsByEmailIgnoreCase(String email);

    List<UserProfile> findByStatusAndIdNot(UserStatus status, UUID id);
}
