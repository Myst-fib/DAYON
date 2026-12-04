package com.example.dayon.backend.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;

import jakarta.persistence.LockModeType;

public interface RegistrationRepository extends JpaRepository<Registration, UUID> {

    long countByEventIdAndStatusIn(UUID eventId, Collection<RegistrationStatus> statuses);

    long countByEventIdAndStatusAndRegisteredAtBefore(UUID eventId, RegistrationStatus status, Instant before);

    boolean existsByEventIdAndEmailAndStatusNot(UUID eventId, String email, RegistrationStatus status);

    Optional<Registration> findByTicketCode(String ticketCode);

    Optional<Registration> findByQrToken(String qrToken);

    List<Registration> findByEventIdOrderByRegisteredAtAsc(UUID eventId);

    Optional<Registration> findFirstByEventIdAndStatusOrderByRegisteredAtAsc(UUID eventId, RegistrationStatus status);

    // Locks the row until the transaction ends, so two scans of one ticket cannot both succeed
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Registration r where r.ticketCode = :code")
    Optional<Registration> findByTicketCodeForUpdate(@Param("code") String code);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Registration r where r.id = :id")
    Optional<Registration> findByIdForUpdate(@Param("id") UUID id);
    @Query("select r.event.id, r.status, count(r) from Registration r group by r.event.id, r.status")
    List<Object[]> countByEventAndStatus();
}