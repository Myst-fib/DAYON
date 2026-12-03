package com.example.dayon.backend.dto;

import java.time.Instant;
import java.util.UUID;

import com.example.dayon.backend.entity.Registration;

public record AttendeeRow(
        UUID id,
        String fullName,
        String email,
        String mobile,
        String ticketCode,
        String status,
        Integer waitlistPosition,
        Instant registeredAt,
        Instant checkedInAt) {

    public static AttendeeRow from(Registration r, Integer waitlistPosition) {
        return new AttendeeRow(r.getId(), r.getFullName(), r.getEmail(), r.getMobile(),
                r.getTicketCode(), r.getStatus().name(), waitlistPosition,
                r.getRegisteredAt(), r.getCheckedInAt());
    }
}