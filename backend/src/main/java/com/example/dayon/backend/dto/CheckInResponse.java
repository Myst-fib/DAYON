package com.example.dayon.backend.dto;

import java.time.Instant;

public record CheckInResponse(
        CheckInResult result,
        String message,
        String attendeeName,
        String ticketCode,
        Instant checkedInAt) { }