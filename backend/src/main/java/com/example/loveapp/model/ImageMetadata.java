package com.example.loveapp.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "image_metadata")
public class ImageMetadata {
    @Id
    private UUID id;

    @Column(nullable = false)
    private UUID ownerId;

    @Column(nullable = false, length = 320)
    private String ownerEmail;

    @Column(nullable = false)
    private String publicId;

    @Column(nullable = false, length = 2048)
    private String url;

    @Column(nullable = false, length = 2048)
    private String secureUrl;

    @Column(nullable = false)
    private String originalFilename;

    @Column(nullable = false, length = 120)
    private String contentType;

    @Column(nullable = false)
    private long sizeBytes;

    private Integer width;

    private Integer height;

    @Column(length = 40)
    private String format;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    protected ImageMetadata() {
    }

    public ImageMetadata(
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
            String format
    ) {
        this.id = id;
        this.ownerId = ownerId;
        this.ownerEmail = ownerEmail;
        this.publicId = publicId;
        this.url = url;
        this.secureUrl = secureUrl;
        this.originalFilename = originalFilename;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.width = width;
        this.height = height;
        this.format = format;
        this.createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOwnerId() {
        return ownerId;
    }

    public String getOwnerEmail() {
        return ownerEmail;
    }

    public String getPublicId() {
        return publicId;
    }

    public String getUrl() {
        return url;
    }

    public String getSecureUrl() {
        return secureUrl;
    }

    public String getOriginalFilename() {
        return originalFilename;
    }

    public String getContentType() {
        return contentType;
    }

    public long getSizeBytes() {
        return sizeBytes;
    }

    public Integer getWidth() {
        return width;
    }

    public Integer getHeight() {
        return height;
    }

    public String getFormat() {
        return format;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
