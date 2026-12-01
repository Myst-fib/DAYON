package com.example.dayon.backend.repository;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;

public interface RegistrationRepository extends JpaRepository<Registration, UUID> {
    long countByEventIdAndStatusIn(UUID eventId, Collection<RegistrationStatus> statuses);
    boolean existsByEventIdAndEmailAndStatusNot(UUID eventId, String email, RegistrationStatus status);
    Optional<Registration> findByTicketCode(String ticketCode);
    Optional<Registration> findByQrToken(String qrToken);
}