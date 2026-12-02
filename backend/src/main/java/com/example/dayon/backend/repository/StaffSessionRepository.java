package com.example.dayon.backend.repository;

import java.time.Instant;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.dayon.backend.entity.StaffSession;

public interface StaffSessionRepository extends JpaRepository<StaffSession, String> {
    Optional<StaffSession> findByTokenHashAndExpiresAtAfter(String tokenHash, Instant now);
    void deleteByExpiresAtBefore(Instant now);
}