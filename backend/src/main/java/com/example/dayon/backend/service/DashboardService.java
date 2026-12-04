package com.example.dayon.backend.service;

import java.time.Instant;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.dayon.backend.dto.DashboardEvent;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;

@Service
public class DashboardService {

    private final EventRepository events;
    private final RegistrationRepository registrations;

    public DashboardService(EventRepository events, RegistrationRepository registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    @Transactional(readOnly = true)
    public List<DashboardEvent> upcoming() {
        Instant now = Instant.now();

        Map<UUID, Map<RegistrationStatus, Long>> counts = new HashMap<>();
        for (Object[] row : registrations.countByEventAndStatus()) {
            counts.computeIfAbsent((UUID) row[0], k -> new EnumMap<>(RegistrationStatus.class))
                  .put((RegistrationStatus) row[1], ((Number) row[2]).longValue());
        }

        return events.findAll(Sort.by("startAt")).stream()
                .filter(e -> e.getEndAt().isAfter(now))
                .map(e -> {
                    Map<RegistrationStatus, Long> c =
                            counts.getOrDefault(e.getId(), new EnumMap<>(RegistrationStatus.class));
                    long confirmedOnly = c.getOrDefault(RegistrationStatus.CONFIRMED, 0L);
                    long checkedIn = c.getOrDefault(RegistrationStatus.CHECKED_IN, 0L);
                    // No-shows only make sense once the event has started
                    Long noShows = now.isBefore(e.getStartAt()) ? null : confirmedOnly;
                    return new DashboardEvent(
                            e.getId(), e.getTitle(), e.getVenue(), e.getStartAt(), e.getEndAt(),
                            e.getStatus().name(), e.getCapacity(),
                            confirmedOnly + checkedIn, checkedIn,
                            c.getOrDefault(RegistrationStatus.WAITLISTED, 0L),
                            c.getOrDefault(RegistrationStatus.CANCELLED, 0L),
                            noShows);
                })
                .toList();
    }
}