package com.example.loveapp.repository;

import com.example.loveapp.model.Connection;
import com.example.loveapp.model.ConnectionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConnectionRepository extends JpaRepository<Connection, UUID> {
    @Query("""
            select c from Connection c
            join fetch c.sender
            join fetch c.receiver
            where c.sender.id = :userId or c.receiver.id = :userId
            order by c.updatedAt desc
            """)
    List<Connection> findAllForUser(@Param("userId") UUID userId);

    @Query("""
            select c from Connection c
            where (c.sender.id = :firstUserId and c.receiver.id = :secondUserId)
               or (c.sender.id = :secondUserId and c.receiver.id = :firstUserId)
            """)
    Optional<Connection> findBetween(
            @Param("firstUserId") UUID firstUserId,
            @Param("secondUserId") UUID secondUserId
    );

    @Query("""
            select case when count(c) > 0 then true else false end
            from Connection c
            where c.status = :status
              and ((c.sender.id = :firstUserId and c.receiver.id = :secondUserId)
                or (c.sender.id = :secondUserId and c.receiver.id = :firstUserId))
            """)
    boolean existsBetweenWithStatus(
            @Param("firstUserId") UUID firstUserId,
            @Param("secondUserId") UUID secondUserId,
            @Param("status") ConnectionStatus status
    );

    @Query("""
            select case when c.sender.id = :userId then c.receiver.id else c.sender.id end
            from Connection c
            where c.status = :status
              and (c.sender.id = :userId or c.receiver.id = :userId)
            """)
    List<UUID> findConnectedUserIds(
            @Param("userId") UUID userId,
            @Param("status") ConnectionStatus status
    );
}
