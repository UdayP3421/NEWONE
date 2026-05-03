package com.example.loveapp.repository;

import com.example.loveapp.model.ImageMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.Collection;
import java.util.UUID;

public interface ImageMetadataRepository extends JpaRepository<ImageMetadata, UUID> {
    List<ImageMetadata> findByOwnerIdOrderByCreatedAtDesc(UUID ownerId);

    List<ImageMetadata> findByOwnerIdIn(Collection<UUID> ownerIds, org.springframework.data.domain.Sort sort);

    Optional<ImageMetadata> findByIdAndOwnerId(UUID id, UUID ownerId);
}
