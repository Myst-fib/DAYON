package com.example.dayon.backend.service;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;

@Service
public class WaitlistService {

    private final EventRepository events;
    private final RegistrationRepository registrations;

    public WaitlistService(EventRepository events, RegistrationRepository registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    /** Confirms the first person on the waitlist, if there is a free spot. */
    @Transactional
    public AttendeeRow promoteNext(UUID eventId) {
        // Lock the event so a registration cannot take the free spot at the same moment
        Event event = events.findByIdForUpdate(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        Registration next = registrations
                .findFirstByEventIdAndStatusOrderByRegisteredAtAsc(eventId, RegistrationStatus.WAITLISTED)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Nobody is on the waitlist."));

        long taken = registrations.countByEventIdAndStatusIn(eventId, EventService.HOLDS_A_SEAT);
        if (taken >= event.getCapacity()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "No free spot. Raise the capacity or cancel a registration first.");
        }

        next.setStatus(RegistrationStatus.CONFIRMED);
        registrations.saveAndFlush(next);
        return AttendeeRow.from(next, null);
    }
}