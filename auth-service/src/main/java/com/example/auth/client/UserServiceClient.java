package com.example.auth.client;

import com.example.auth.dto.CreateUserProfileRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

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

    public void createProfile(CreateUserProfileRequest request) {
        restClient.post()
                .uri("/internal/users")
                .contentType(MediaType.APPLICATION_JSON)
                .header("X-Internal-Token", internalToken)
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }
}
