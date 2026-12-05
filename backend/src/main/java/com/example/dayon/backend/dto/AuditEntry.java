package com.example.dayon.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record AuditEntry(
        long id, Instant createdAt, String actor, String action,
        String entityType, UUID entityId, String description) { }