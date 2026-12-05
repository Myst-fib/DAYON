package com.example.dayon.backend.service;

import java.util.UUID;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.mail.TicketEmail;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;
import com.example.dayon.backend.security.StaffPrincipal;

@Service
public class WaitlistService {

    private final EventRepository events;
    private final RegistrationRepository registrations;
    private final AuditService audit;
    private final ApplicationEventPublisher publisher;

    public WaitlistService(EventRepository events, RegistrationRepository registrations,
                           AuditService audit, ApplicationEventPublisher publisher) {
        this.events = events;
        this.registrations = registrations;
        this.audit = audit;
        this.publisher = publisher;
    }

    /** Confirms the first person on the waitlist, if there is a free spot. */
    @Transactional
    public AttendeeRow promoteNext(UUID eventId, StaffPrincipal staff) {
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
        audit.record(staff.id(), "WAITLIST_PROMOTED", "REGISTRATION", next.getId(),
                "Promoted " + next.getFullName() + " from the waitlist for \"" + event.getTitle() + "\"");
        publisher.publishEvent(TicketEmail.of(TicketEmail.Kind.PROMOTED, next, null));
        return AttendeeRow.from(next, null);
    }
}