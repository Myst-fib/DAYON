package com.example.dayon.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record DashboardEvent(
        UUID id, String title, String venue, Instant startAt, Instant endAt, String status,
        int capacity, long confirmed, long checkedIn, long waitlisted, long cancelled, Long noShows) { }