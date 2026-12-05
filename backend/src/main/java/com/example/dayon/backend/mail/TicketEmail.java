package com.example.dayon.backend.mail;

import java.time.Instant;

import com.example.dayon.backend.entity.Registration;

public record TicketEmail(
        Kind kind, String to, String fullName, String ticketCode,
        String eventTitle, String venue, Instant startAt, Instant endAt, Integer waitlistPosition) {

    public enum Kind { CONFIRMED, WAITLISTED, PROMOTED }

    public static TicketEmail of(Kind kind, Registration r, Integer waitlistPosition) {
        return new TicketEmail(kind, r.getEmail(), r.getFullName(), r.getTicketCode(),
                r.getEvent().getTitle(), r.getEvent().getVenue(),
                r.getEvent().getStartAt(), r.getEvent().getEndAt(), waitlistPosition);
    }
}