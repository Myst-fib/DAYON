package com.example.dayon.backend.dto;

import java.time.Instant;
import java.util.UUID;

import com.example.dayon.backend.entity.Registration;

public record RegistrationResponse(
        UUID id,
        String ticketCode,
        String qrToken,
        String status,
        Integer waitlistPosition,
        String fullName,
        String email,
        String mobile,
        Instant registeredAt,
        UUID eventId,
        String eventTitle,
        String venue,
        Instant startAt,
        Instant endAt) {

    public static RegistrationResponse from(Registration r, Integer waitlistPosition) {
        return new RegistrationResponse(
                r.getId(), r.getTicketCode(), r.getQrToken(), r.getStatus().name(), waitlistPosition,
                r.getFullName(), r.getEmail(), r.getMobile(), r.getRegisteredAt(),
                r.getEvent().getId(), r.getEvent().getTitle(), r.getEvent().getVenue(),
                r.getEvent().getStartAt(), r.getEvent().getEndAt());
    }
}