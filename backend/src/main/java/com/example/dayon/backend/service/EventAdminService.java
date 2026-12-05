package com.example.dayon.backend.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.EventAdminRequest;
import com.example.dayon.backend.dto.StaffEventDetail;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.EventStatus;
import com.example.dayon.backend.exception.FieldValidationException;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;
import com.example.dayon.backend.security.StaffPrincipal;

@Service
public class EventAdminService {

    private record Snapshot(String title, String description, String venue,
                            Instant startAt, Instant endAt, int capacity, EventStatus status) {
        static Snapshot of(Event e) {
            return new Snapshot(e.getTitle(), e.getDescription(), e.getVenue(),
                    e.getStartAt(), e.getEndAt(), e.getCapacity(), e.getStatus());
        }
    }

    private final EventRepository events;
    private final RegistrationRepository registrations;
    private final AuditService audit;

    public EventAdminService(EventRepository events, RegistrationRepository registrations, AuditService audit) {
        this.events = events;
        this.registrations = registrations;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public StaffEventDetail get(UUID id) {
        Event e = events.findById(id).orElseThrow(this::notFound);
        return StaffEventDetail.from(e, seats(e));
    }

    @Transactional
    public StaffEventDetail create(EventAdminRequest req, StaffPrincipal staff) {
        check(req, 0);
        Event e = new Event();
        apply(e, req);
        events.saveAndFlush(e);
        audit.record(staff.id(), "EVENT_CREATED", "EVENT", e.getId(),
                "Created event \"" + e.getTitle() + "\" (" + e.getStatus() + ", capacity " + e.getCapacity() + ")");
        return StaffEventDetail.from(e, 0);
    }

    @Transactional
    public StaffEventDetail update(UUID id, EventAdminRequest req, StaffPrincipal staff) {
        // Lock the event so a registration cannot slip in while capacity is being lowered
        Event e = events.findByIdForUpdate(id).orElseThrow(this::notFound);
        long registered = seats(e);
        check(req, registered);

        Snapshot before = Snapshot.of(e);
        apply(e, req);
        events.saveAndFlush(e);
        audit.record(staff.id(), "EVENT_EDITED", "EVENT", e.getId(),
                "Edited event \"" + e.getTitle() + "\": " + describe(before, Snapshot.of(e)));
        return StaffEventDetail.from(e, registered);
    }

    private String describe(Snapshot a, Snapshot b) {
        List<String> changes = new ArrayList<>();
        if (!Objects.equals(a.title(), b.title())) changes.add("title");
        if (!Objects.equals(a.description(), b.description())) changes.add("description");
        if (!Objects.equals(a.venue(), b.venue())) changes.add("venue");
        if (!a.startAt().equals(b.startAt()) || !a.endAt().equals(b.endAt())) changes.add("date and time");
        if (a.capacity() != b.capacity()) changes.add("capacity from " + a.capacity() + " to " + b.capacity());
        if (a.status() != b.status()) changes.add("status from " + a.status() + " to " + b.status());
        return changes.isEmpty() ? "no field changes" : String.join(", ", changes);
    }

    private void check(EventAdminRequest req, long registered) {
        Map<String, String> errors = new LinkedHashMap<>();
        if (!req.endAt().isAfter(req.startAt())) {
            errors.put("endAt", "End time must be after the start time.");
        }
        if (req.capacity() < registered) {
            errors.put("capacity", "Capacity can't be lower than the " + registered + " "
                    + (registered == 1 ? "person" : "people") + " already registered.");
        }
        if (!errors.isEmpty()) {
            throw new FieldValidationException(errors);
        }
    }

    private void apply(Event e, EventAdminRequest r) {
        e.setTitle(r.title().trim());
        String description = r.description() == null ? "" : r.description().trim();
        e.setDescription(description.isEmpty() ? null : description);
        e.setVenue(r.venue().trim());
        e.setStartAt(r.startAt());
        e.setEndAt(r.endAt());
        e.setCapacity(r.capacity());
        e.setStatus(r.status());
    }

    private long seats(Event e) {
        return registrations.countByEventIdAndStatusIn(e.getId(), EventService.HOLDS_A_SEAT);
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found");
    }
}