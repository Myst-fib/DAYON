package com.example.dayon.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record StaffEventSummary(
        UUID id,
        String title,
        String venue,
        Instant startAt,
        Instant endAt,
        int capacity,
        String status,
        long registered,
        long checkedIn) { }