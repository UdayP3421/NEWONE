package com.example.image.client;

import com.example.image.dto.ConnectionVisibilityResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.UUID;

@Component
public class UserServiceClient {
    private final RestClient restClient;
    private final String internalToken;

    public UserServiceClient(
            RestClient.Builder builder,
            @Value("${services.user-service-url}") String userServiceUrl,
            @Value("${services.internal-token}") String internalToken
    ) {
        this.restClient = builder.baseUrl(userServiceUrl).build();
        this.internalToken = internalToken;
    }

    public List<UUID> approvedConnectionIds(UUID userId) {
        return restClient.get()
                .uri("/internal/connections/{userId}/approved-user-ids", userId)
                .header("X-Internal-Token", internalToken)
                .retrieve()
                .body(new ParameterizedTypeReference<>() {
                });
    }

    public boolean canView(UUID viewerId, UUID ownerId) {
        if (viewerId.equals(ownerId)) {
            return true;
        }
        ConnectionVisibilityResponse response = restClient.get()
                .uri("/internal/connections/{viewerId}/{ownerId}", viewerId, ownerId)
                .header("X-Internal-Token", internalToken)
                .retrieve()
                .body(ConnectionVisibilityResponse.class);
        return response != null && response.connected();
    }
}
