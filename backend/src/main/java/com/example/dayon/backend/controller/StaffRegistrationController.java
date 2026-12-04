package com.example.dayon.backend.controller;

import java.util.UUID;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.security.StaffPrincipal;
import com.example.dayon.backend.service.CancellationService;
import com.example.dayon.backend.service.UndoCheckInService;

@RestController
@RequestMapping("/api/staff/registrations")
public class StaffRegistrationController {

    private final CancellationService cancellation;
    private final UndoCheckInService undoCheckIn;

    public StaffRegistrationController(CancellationService cancellation, UndoCheckInService undoCheckIn) {
        this.cancellation = cancellation;
        this.undoCheckIn = undoCheckIn;
    }

    @PostMapping("/{id}/cancel")
    public AttendeeRow cancel(@PathVariable UUID id, @AuthenticationPrincipal StaffPrincipal staff) {
        return cancellation.cancelByStaff(id, staff);
    }

    @PostMapping("/{id}/undo-check-in")
    public AttendeeRow undoCheckIn(@PathVariable UUID id, @AuthenticationPrincipal StaffPrincipal staff) {
        return undoCheckIn.undo(id, staff);
    }
}