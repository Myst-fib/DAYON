package com.example.dayon.backend.dto;

import java.time.Instant;
import java.util.UUID;

import com.example.dayon.backend.entity.Event;

public record StaffEventDetail(
        UUID id, String title, String description, String venue,
        Instant startAt, Instant endAt, int capacity, String status, long registered) {

    public static StaffEventDetail from(Event e, long registered) {
        return new StaffEventDetail(e.getId(), e.getTitle(), e.getDescription(), e.getVenue(),
                e.getStartAt(), e.getEndAt(), e.getCapacity(), e.getStatus().name(), registered);
    }
}