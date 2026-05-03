package com.example.user.client;

import com.example.user.dto.UpdateAuthStatusRequest;
import com.example.user.model.UserStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.UUID;

@Component
public class AuthServiceClient {
    private final RestClient restClient;
    private final String internalToken;

    public AuthServiceClient(
            RestClient.Builder builder,
            @Value("${services.auth-service-url}") String authServiceUrl,
            @Value("${security.internal-token}") String internalToken
    ) {
        this.restClient = builder.baseUrl(authServiceUrl).build();
        this.internalToken = internalToken;
    }

    public void updateStatus(UUID userId, UserStatus status) {
        restClient.put()
                .uri("/internal/auth/users/{id}/status", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .header("X-Internal-Token", internalToken)
                .body(new UpdateAuthStatusRequest(status))
                .retrieve()
                .toBodilessEntity();
    }
}
