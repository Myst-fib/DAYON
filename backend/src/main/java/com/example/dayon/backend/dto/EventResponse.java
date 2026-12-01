package com.example.dayon.backend.dto;

import java.time.Instant;
import java.util.UUID;

import com.example.dayon.backend.entity.Event;

public record EventResponse(
        UUID id,
        String title,
        String description,
        String venue,
        Instant startAt,
        Instant endAt,
        int capacity,
        int spotsLeft,
        boolean full,
        boolean ended) {

    public static EventResponse from(Event e, long taken, Instant now) {
        int left = (int) Math.max(0, e.getCapacity() - taken);
        return new EventResponse(
                e.getId(), e.getTitle(), e.getDescription(), e.getVenue(),
                e.getStartAt(), e.getEndAt(), e.getCapacity(),
                left, left == 0, now.isAfter(e.getEndAt()));
    }
}