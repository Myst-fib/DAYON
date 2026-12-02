package com.example.dayon.backend.dto;

import java.util.List;
import java.util.UUID;

public record AttendeeListResponse(
        UUID eventId,
        String title,
        int capacity,
        long registered,
        long checkedIn,
        List<AttendeeRow> rows) { }