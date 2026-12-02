package com.example.dayon.backend.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.RegistrationRequest;
import com.example.dayon.backend.dto.RegistrationResponse;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.EventStatus;
import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;

@Service
public class RegistrationService {

    private final EventRepository events;
    private final RegistrationRepository registrations;
    private final TokenGenerator tokens;

    public RegistrationService(EventRepository events, RegistrationRepository registrations,
                               TokenGenerator tokens) {
        this.events = events;
        this.registrations = registrations;
        this.tokens = tokens;
    }

    @Transactional
    public RegistrationResponse register(UUID eventId, RegistrationRequest req) {
        // Lock the event row so concurrent requests are handled one at a time
        Event event = events.findByIdForUpdate(eventId)
                .filter(e -> e.getStatus() == EventStatus.PUBLISHED)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        if (Instant.now().isAfter(event.getEndAt())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This event has already ended");
        }

        String email = req.email().trim().toLowerCase();
        if (registrations.existsByEventIdAndEmailAndStatusNot(eventId, email, RegistrationStatus.CANCELLED)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This email is already registered for this event");
        }

        long taken = registrations.countByEventIdAndStatusIn(eventId, EventService.HOLDS_A_SEAT);
        if (taken >= event.getCapacity()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This event is full");
        }

        Registration r = new Registration();
        r.setEvent(event);
        r.setFullName(req.fullName());
        r.setEmail(email);
        r.setMobile(req.mobile());
        r.setTicketCode(tokens.ticketCode());
        r.setQrToken(tokens.qrToken());
        r.setStatus(RegistrationStatus.CONFIRMED);

        try {
            registrations.saveAndFlush(r);
        } catch (DataIntegrityViolationException ex) {
            // Database safety net: unique email index or (very unlikely) a code collision
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This email is already registered for this event");
        }
        return RegistrationResponse.from(r);
    }
    @Transactional(readOnly = true)
    public RegistrationResponse lookup(String ticketCode, String email) {
        String code = ticketCode.trim().toUpperCase();
        String mail = email.trim().toLowerCase();
        Registration r = registrations.findByTicketCode(code)
                .filter(reg -> reg.getEmail().equals(mail))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        return RegistrationResponse.from(r);
    }
}