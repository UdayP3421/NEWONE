package com.example.loveapp.dto;

import com.example.loveapp.model.Connection;
import com.example.loveapp.model.ConnectionStatus;

import java.time.Instant;
import java.util.UUID;

public record ConnectionResponse(
        UUID id,
        UserProfileResponse sender,
        UserProfileResponse receiver,
        ConnectionStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static ConnectionResponse from(Connection connection) {
        return new ConnectionResponse(
                connection.getId(),
                UserProfileResponse.from(connection.getSender()),
                UserProfileResponse.from(connection.getReceiver()),
                connection.getStatus(),
                connection.getCreatedAt(),
                connection.getUpdatedAt()
        );
    }
}
