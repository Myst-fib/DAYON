package com.example.dayon.backend.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.dto.RegistrationResponse;
import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.RegistrationRepository;
import com.example.dayon.backend.security.StaffPrincipal;

@Service
public class CancellationService {

    private final RegistrationRepository registrations;
    private final AuditService audit;

    public CancellationService(RegistrationRepository registrations, AuditService audit) {
        this.registrations = registrations;
        this.audit = audit;
    }

    /** An attendee cancels their own registration, proving it with ticket code + email. */
    @Transactional
    public RegistrationResponse cancelOwn(String ticketCode, String email) {
        String code = ticketCode.trim().toUpperCase();
        String mail = email.trim().toLowerCase();
        Registration r = registrations.findByTicketCodeForUpdate(code)
                .filter(reg -> reg.getEmail().equals(mail))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        cancel(r, null);
        audit.record(null, "REGISTRATION_CANCELLED", "REGISTRATION", r.getId(),
                "Cancelled own registration of " + r.getFullName() + " for \"" + r.getEvent().getTitle() + "\"");
        return RegistrationResponse.from(r, null);
    }

    /** Staff cancel any registration from the attendee list. */
    @Transactional
    public AttendeeRow cancelByStaff(UUID registrationId, StaffPrincipal staff) {
        Registration r = registrations.findByIdForUpdate(registrationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));
        cancel(r, staff.id());
        audit.record(staff.id(), "REGISTRATION_CANCELLED", "REGISTRATION", r.getId(),
                "Cancelled the registration of " + r.getFullName() + " for \"" + r.getEvent().getTitle() + "\"");
        return AttendeeRow.from(r, null);
    }

    private void cancel(Registration r, UUID cancelledBy) {
        if (r.getStatus() == RegistrationStatus.CHECKED_IN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "A checked-in registration can't be cancelled.");
        }
        if (r.getStatus() == RegistrationStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This registration is already cancelled.");
        }
        r.setStatus(RegistrationStatus.CANCELLED);
        r.setCancelledAt(Instant.now());
        r.setCancelledBy(cancelledBy);
        registrations.saveAndFlush(r);
    }
}