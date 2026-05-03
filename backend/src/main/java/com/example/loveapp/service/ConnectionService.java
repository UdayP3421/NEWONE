package com.example.loveapp.service;

import com.example.loveapp.dto.ConnectionResponse;
import com.example.loveapp.model.Connection;
import com.example.loveapp.model.ConnectionStatus;
import com.example.loveapp.model.UserProfile;
import com.example.loveapp.model.UserStatus;
import com.example.loveapp.repository.ConnectionRepository;
import com.example.loveapp.repository.UserProfileRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class ConnectionService {
    private final ConnectionRepository connectionRepository;
    private final UserProfileRepository userProfileRepository;

    public ConnectionService(ConnectionRepository connectionRepository, UserProfileRepository userProfileRepository) {
        this.connectionRepository = connectionRepository;
        this.userProfileRepository = userProfileRepository;
    }

    @Transactional
    public ConnectionResponse request(UUID senderId, UUID receiverId) {
        if (senderId.equals(receiverId)) {
            throw new IllegalArgumentException("You cannot connect with yourself");
        }

        UserProfile sender = approvedUser(senderId, "Sender not found");
        UserProfile receiver = approvedUser(receiverId, "Receiver not found");

        connectionRepository.findBetween(senderId, receiverId).ifPresent(connection -> {
            throw new IllegalArgumentException("Connection request already exists");
        });

        return ConnectionResponse.from(connectionRepository.save(new Connection(UUID.randomUUID(), sender, receiver)));
    }

    public List<ConnectionResponse> list(UUID userId) {
        return connectionRepository.findAllForUser(userId).stream()
                .map(ConnectionResponse::from)
                .toList();
    }

    @Transactional
    public ConnectionResponse accept(UUID currentUserId, UUID connectionId) {
        Connection connection = ownedPendingRequest(currentUserId, connectionId);
        connection.updateStatus(ConnectionStatus.APPROVED);
        return ConnectionResponse.from(connection);
    }

    @Transactional
    public ConnectionResponse reject(UUID currentUserId, UUID connectionId) {
        Connection connection = ownedPendingRequest(currentUserId, connectionId);
        connection.updateStatus(ConnectionStatus.REJECTED);
        return ConnectionResponse.from(connection);
    }

    public boolean areConnected(UUID firstUserId, UUID secondUserId) {
        if (firstUserId.equals(secondUserId)) {
            return true;
        }
        return connectionRepository.existsBetweenWithStatus(firstUserId, secondUserId, ConnectionStatus.APPROVED);
    }

    public List<UUID> connectedUserIds(UUID userId) {
        return connectionRepository.findConnectedUserIds(userId, ConnectionStatus.APPROVED);
    }

    private Connection ownedPendingRequest(UUID currentUserId, UUID connectionId) {
        Connection connection = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new IllegalArgumentException("Connection request not found"));
        if (!connection.getReceiver().getId().equals(currentUserId)) {
            throw new SecurityException("Only the request receiver can update this connection");
        }
        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new IllegalArgumentException("Connection request has already been handled");
        }
        return connection;
    }

    private UserProfile approvedUser(UUID id, String message) {
        UserProfile profile = userProfileRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(message));
        if (profile.getStatus() != UserStatus.APPROVED) {
            throw new IllegalArgumentException("Connections are only available for approved users");
        }
        return profile;
    }
}
