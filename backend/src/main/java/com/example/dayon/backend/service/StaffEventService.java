package com.example.dayon.backend.service;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.AttendeeListResponse;
import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.dto.StaffEventSummary;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;

@Service
public class StaffEventService {

    private static final List<RegistrationStatus> CHECKED_IN = List.of(RegistrationStatus.CHECKED_IN);

    private final EventRepository events;
    private final RegistrationRepository registrations;

    public StaffEventService(EventRepository events, RegistrationRepository registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    @Transactional(readOnly = true)
    public List<StaffEventSummary> listEvents() {
        return events.findAll(Sort.by("startAt")).stream()
                .map(e -> new StaffEventSummary(
                        e.getId(), e.getTitle(), e.getVenue(), e.getStartAt(), e.getEndAt(),
                        e.getCapacity(), e.getStatus().name(),
                        registrations.countByEventIdAndStatusIn(e.getId(), EventService.HOLDS_A_SEAT),
                        registrations.countByEventIdAndStatusIn(e.getId(), CHECKED_IN)))
                .toList();
    }

    @Transactional(readOnly = true)
    public AttendeeListResponse attendees(UUID eventId, String search) {
        Event e = events.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        String q = search == null ? "" : search.trim().toLowerCase();
        List<AttendeeRow> rows = registrations.findByEventIdOrderByRegisteredAtAsc(eventId).stream()
                .filter(r -> q.isEmpty()
                        || r.getFullName().toLowerCase().contains(q)
                        || r.getTicketCode().toLowerCase().contains(q))
                .map(AttendeeRow::from)
                .toList();

        return new AttendeeListResponse(
                e.getId(), e.getTitle(), e.getCapacity(),
                registrations.countByEventIdAndStatusIn(eventId, EventService.HOLDS_A_SEAT),
                registrations.countByEventIdAndStatusIn(eventId, CHECKED_IN),
                rows);
    }
}