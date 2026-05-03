package com.example.loveapp.repository;

import com.example.loveapp.model.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;
import java.util.List;
import com.example.loveapp.model.UserStatus;

public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {
    boolean existsByEmailIgnoreCase(String email);

    List<UserProfile> findByStatusAndIdNot(UserStatus status, UUID id);
}
