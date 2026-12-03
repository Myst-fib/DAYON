package com.example.dayon.backend.service;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.EventAdminRequest;
import com.example.dayon.backend.dto.StaffEventDetail;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.exception.FieldValidationException;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;

@Service
public class EventAdminService {

    private final EventRepository events;
    private final RegistrationRepository registrations;

    public EventAdminService(EventRepository events, RegistrationRepository registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    @Transactional(readOnly = true)
    public StaffEventDetail get(UUID id) {
        Event e = events.findById(id).orElseThrow(this::notFound);
        return StaffEventDetail.from(e, seats(e));
    }

    @Transactional
    public StaffEventDetail create(EventAdminRequest req) {
        check(req, 0);
        Event e = new Event();
        apply(e, req);
        return StaffEventDetail.from(events.saveAndFlush(e), 0);
    }

    @Transactional
    public StaffEventDetail update(UUID id, EventAdminRequest req) {
        // Lock the event so a registration cannot slip in while capacity is being lowered
        Event e = events.findByIdForUpdate(id).orElseThrow(this::notFound);
        long registered = seats(e);
        check(req, registered);
        apply(e, req);
        return StaffEventDetail.from(events.saveAndFlush(e), registered);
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