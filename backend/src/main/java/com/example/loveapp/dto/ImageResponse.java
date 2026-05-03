package com.example.loveapp.dto;

import com.example.loveapp.model.ImageMetadata;

import java.time.Instant;
import java.util.UUID;

public record ImageResponse(
        UUID id,
        UUID ownerId,
        String ownerEmail,
        String publicId,
        String url,
        String secureUrl,
        String originalFilename,
        String contentType,
        long sizeBytes,
        Integer width,
        Integer height,
        String format,
        Instant createdAt
) {
    public static ImageResponse from(ImageMetadata metadata) {
        return new ImageResponse(
                metadata.getId(),
                metadata.getOwnerId(),
                metadata.getOwnerEmail(),
                metadata.getPublicId(),
                metadata.getUrl(),
                metadata.getSecureUrl(),
                metadata.getOriginalFilename(),
                metadata.getContentType(),
                metadata.getSizeBytes(),
                metadata.getWidth(),
                metadata.getHeight(),
                metadata.getFormat(),
                metadata.getCreatedAt()
        );
    }
}
