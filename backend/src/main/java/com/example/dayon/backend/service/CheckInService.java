package com.example.dayon.backend.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.CheckInResponse;
import com.example.dayon.backend.dto.CheckInResult;
import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;
import com.example.dayon.backend.security.StaffPrincipal;

@Service
public class CheckInService {

    private static final ZoneId MANILA = ZoneId.of("Asia/Manila");
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("EEE, MMM d", Locale.ENGLISH);

    private final EventRepository events;
    private final RegistrationRepository registrations;
    private final AuditService audit;

    public CheckInService(EventRepository events, RegistrationRepository registrations, AuditService audit) {
        this.events = events;
        this.registrations = registrations;
        this.audit = audit;
    }

    @Transactional
    public CheckInResponse checkIn(UUID eventId, String rawCode, StaffPrincipal staff) {
        Event event = events.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        String code = rawCode.trim().toUpperCase();

        // Check 1: does the code exist and belong to THIS event?
        Registration r = registrations.findByTicketCodeForUpdate(code)
                .filter(reg -> reg.getEvent().getId().equals(eventId))
                .orElse(null);
        if (r == null) {
            return new CheckInResponse(CheckInResult.INVALID, "Invalid ticket", null, null, null);
        }

        // Check 2: what is its status?
        RegistrationStatus status = r.getStatus();
        if (status == RegistrationStatus.CHECKED_IN) {
            return respond(CheckInResult.ALREADY_CHECKED_IN, "Already checked in", r);
        }
        if (status == RegistrationStatus.WAITLISTED) {
            return respond(CheckInResult.WAITLISTED, "On waitlist \u2014 not confirmed", r);
        }
        if (status == RegistrationStatus.CANCELLED) {
            return respond(CheckInResult.CANCELLED, "Cancelled", r);
        }

        // Confirmed: only allowed on the event day (Cebu time)
        if (!isEventDay(event)) {
            String day = DAY.format(event.getStartAt().atZone(MANILA));
            return respond(CheckInResult.NOT_EVENT_DAY,
                    "Check-in is only open on the event day (" + day + ")", r);
        }

        r.setStatus(RegistrationStatus.CHECKED_IN);
        r.setCheckedInAt(Instant.now());
        r.setCheckedInBy(staff.id());
        registrations.saveAndFlush(r);
        audit.record(staff.id(), "CHECK_IN", "REGISTRATION", r.getId(),
                "Checked in " + r.getFullName() + " for \"" + event.getTitle() + "\"");
        return respond(CheckInResult.CHECKED_IN, "Checked in", r);
    }

    private boolean isEventDay(Event event) {
        LocalDate today = LocalDate.now(MANILA);
        LocalDate start = event.getStartAt().atZone(MANILA).toLocalDate();
        LocalDate end = event.getEndAt().atZone(MANILA).toLocalDate();
        return !today.isBefore(start) && !today.isAfter(end);
    }

    private CheckInResponse respond(CheckInResult result, String message, Registration r) {
        return new CheckInResponse(result, message, r.getFullName(), r.getTicketCode(), r.getCheckedInAt());
    }
}