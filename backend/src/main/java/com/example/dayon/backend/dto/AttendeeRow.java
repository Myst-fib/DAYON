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
        Instant registeredAt,
        Instant checkedInAt) {

    public static AttendeeRow from(Registration r) {
        return new AttendeeRow(r.getId(), r.getFullName(), r.getEmail(), r.getMobile(),
                r.getTicketCode(), r.getStatus().name(), r.getRegisteredAt(), r.getCheckedInAt());
    }
}