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

@RestController
@RequestMapping("/api/staff/registrations")
public class StaffRegistrationController {

    private final CancellationService cancellation;

    public StaffRegistrationController(CancellationService cancellation) {
        this.cancellation = cancellation;
    }

    @PostMapping("/{id}/cancel")
    public AttendeeRow cancel(@PathVariable UUID id, @AuthenticationPrincipal StaffPrincipal staff) {
        return cancellation.cancelByStaff(id, staff);
    }
}