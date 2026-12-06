package com.example.dayon.backend.service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.EventResponse;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.EventStatus;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;

@Service
public class EventService {

    // Only these statuses use up a seat (waitlisted and cancelled do not)
    public static final List<RegistrationStatus> HOLDS_A_SEAT =
            List.of(RegistrationStatus.CONFIRMED, RegistrationStatus.CHECKED_IN);

    private final EventRepository events;
    private final RegistrationRepository registrations;

    public EventService(EventRepository events, RegistrationRepository registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    @Transactional(readOnly = true)
    public List<EventResponse> listPublished() {
        Instant now = Instant.now();
        List<Event> all = events.findByStatusOrderByStartAtAsc(EventStatus.PUBLISHED);

        // Events still open come first, soonest first
        List<Event> open = all.stream().filter(e -> e.getEndAt().isAfter(now)).toList();
        // Ended events go to the bottom, most recent first
        List<Event> ended = all.stream().filter(e -> !e.getEndAt().isAfter(now))
                .sorted(Comparator.comparing(Event::getStartAt).reversed()).toList();

        return Stream.concat(open.stream(), ended.stream())
                .map(e -> EventResponse.from(e, seatsTaken(e), now))
                .toList();
    }

    @Transactional(readOnly = true)
    public EventResponse getPublished(UUID id) {
        Event e = events.findById(id)
                .filter(ev -> ev.getStatus() == EventStatus.PUBLISHED)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));
        return EventResponse.from(e, seatsTaken(e), Instant.now());
    }

    public long seatsTaken(Event e) {
        return registrations.countByEventIdAndStatusIn(e.getId(), HOLDS_A_SEAT);
    }
}