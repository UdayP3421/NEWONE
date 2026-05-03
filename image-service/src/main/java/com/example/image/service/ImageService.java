package com.example.image.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.example.image.client.UserServiceClient;
import com.example.image.dto.ImageResponse;
import com.example.image.model.ImageMetadata;
import com.example.image.repository.ImageMetadataRepository;
import com.example.image.security.CurrentUser;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ImageService {
    private final ImageMetadataRepository repository;
    private final Cloudinary cloudinary;
    private final UserServiceClient userServiceClient;
    private final String folder;

    public ImageService(
            ImageMetadataRepository repository,
            Cloudinary cloudinary,
            UserServiceClient userServiceClient,
            @Value("${cloudinary.folder}") String folder
    ) {
        this.repository = repository;
        this.cloudinary = cloudinary;
        this.userServiceClient = userServiceClient;
        this.folder = folder;
    }

    @Transactional
    public ImageResponse upload(CurrentUser currentUser, MultipartFile file) {
        validate(file);
        UUID id = UUID.randomUUID();
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> uploaded = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                    "folder", folder,
                    "public_id", id.toString(),
                    "resource_type", "image"
            ));
            ImageMetadata metadata = new ImageMetadata(
                    id,
                    currentUser.id(),
                    currentUser.email(),
                    uploaded.get("public_id").toString(),
                    uploaded.get("url").toString(),
                    uploaded.get("secure_url").toString(),
                    safeFilename(file),
                    file.getContentType(),
                    file.getSize(),
                    asInteger(uploaded.get("width")),
                    asInteger(uploaded.get("height")),
                    uploaded.get("format") == null ? null : uploaded.get("format").toString()
            );
            try {
                return ImageResponse.from(repository.save(metadata));
            } catch (RuntimeException ex) {
                destroyQuietly(metadata.getPublicId());
                throw ex;
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Image upload failed", ex);
        }
    }

    public List<ImageResponse> listMine(CurrentUser currentUser) {
        List<UUID> visibleOwnerIds = new java.util.ArrayList<>();
        visibleOwnerIds.add(currentUser.id());
        try {
            visibleOwnerIds.addAll(userServiceClient.approvedConnectionIds(currentUser.id()));
        } catch (RuntimeException ex) {
            throw new IllegalStateException("Unable to resolve image privacy connections", ex);
        }

        return repository.findByOwnerIdIn(visibleOwnerIds, Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(ImageResponse::from)
                .toList();
    }

    public List<ImageResponse> listAll() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(ImageResponse::from)
                .toList();
    }

    @Transactional
    public void delete(CurrentUser currentUser, UUID id) {
        ImageMetadata metadata = currentUser.isAdmin()
                ? repository.findById(id).orElseThrow(() -> new IllegalArgumentException("Image not found"))
                : repository.findByIdAndOwnerId(id, currentUser.id()).orElseThrow(() -> new IllegalArgumentException("Image not found"));

        try {
            cloudinary.uploader().destroy(metadata.getPublicId(), ObjectUtils.emptyMap());
            repository.delete(metadata);
        } catch (IOException ex) {
            throw new IllegalStateException("Image delete failed", ex);
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file is required");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image uploads are supported");
        }
    }

    private String safeFilename(MultipartFile file) {
        String filename = StringUtils.cleanPath(file.getOriginalFilename() == null ? "" : file.getOriginalFilename());
        if (filename.isBlank() || filename.contains("..")) {
            return "upload";
        }
        return filename.length() > 255 ? filename.substring(filename.length() - 255) : filename;
    }

    private Integer asInteger(Object value) {
        return value instanceof Number number ? number.intValue() : null;
    }

    private void destroyQuietly(String publicId) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (IOException ignored) {
            // Metadata persistence failed; preserve the original database exception.
        }
    }
}
