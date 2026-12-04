package com.example.dayon.backend.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.AttendeeListResponse;
import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.dto.StaffEventSummary;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;
import com.example.dayon.backend.repository.StaffUserRepository;

@Service
public class StaffEventService {

    private static final List<RegistrationStatus> CHECKED_IN = List.of(RegistrationStatus.CHECKED_IN);

    private final EventRepository events;
    private final RegistrationRepository registrations;
    private final StaffUserRepository staff;

    public StaffEventService(EventRepository events, RegistrationRepository registrations,
                             StaffUserRepository staff) {
        this.events = events;
        this.registrations = registrations;
        this.staff = staff;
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

        List<Registration> all = registrations.findByEventIdOrderByRegisteredAtAsc(eventId);

        // Names of the staff who undid a check-in
        Set<UUID> undoerIds = all.stream().map(Registration::getCheckInUndoneBy)
                .filter(Objects::nonNull).collect(Collectors.toSet());
        Map<UUID, String> names = new HashMap<>();
        staff.findAllById(undoerIds).forEach(s -> names.put(s.getId(), s.getName()));

        String q = search == null ? "" : search.trim().toLowerCase();
        List<AttendeeRow> rows = new ArrayList<>();
        int waitlisted = 0;

        // Waitlist positions are counted on the full list, so a search never changes them
        for (Registration r : all) {
            Integer position = null;
            if (r.getStatus() == RegistrationStatus.WAITLISTED) {
                position = ++waitlisted;
            }
            boolean matches = q.isEmpty()
                    || r.getFullName().toLowerCase().contains(q)
                    || r.getTicketCode().toLowerCase().contains(q);
            if (matches) {
                rows.add(AttendeeRow.from(r, position, names.get(r.getCheckInUndoneBy())));
            }
        }

        return new AttendeeListResponse(
                e.getId(), e.getTitle(), e.getCapacity(),
                registrations.countByEventIdAndStatusIn(eventId, EventService.HOLDS_A_SEAT),
                registrations.countByEventIdAndStatusIn(eventId, CHECKED_IN),
                waitlisted,
                rows);
    }
}