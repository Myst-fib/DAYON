package com.example.dayon.backend.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.RegistrationRepository;
import com.example.dayon.backend.security.StaffPrincipal;

@Service
public class UndoCheckInService {

    private final RegistrationRepository registrations;
    private final AuditService audit;

    public UndoCheckInService(RegistrationRepository registrations, AuditService audit) {
        this.registrations = registrations;
        this.audit = audit;
    }

    @Transactional
    public AttendeeRow undo(UUID registrationId, StaffPrincipal staff) {
        // Same row lock as check-in, so an undo and a scan cannot clash
        Registration r = registrations.findByIdForUpdate(registrationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (r.getStatus() != RegistrationStatus.CHECKED_IN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only a checked-in registration can be undone.");
        }

        r.setStatus(RegistrationStatus.CONFIRMED);
        r.setCheckedInAt(null);
        r.setCheckedInBy(null);
        r.setCheckInUndoneAt(Instant.now());
        r.setCheckInUndoneBy(staff.id());
        registrations.saveAndFlush(r);
        audit.record(staff.id(), "UNDO_CHECK_IN", "REGISTRATION", r.getId(),
                "Undid the check-in of " + r.getFullName() + " for \"" + r.getEvent().getTitle() + "\"");
        return AttendeeRow.from(r, null, staff.name());
    }
}