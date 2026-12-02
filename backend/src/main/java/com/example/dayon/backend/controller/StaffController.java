package com.example.dayon.backend.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.AttendeeListResponse;
import com.example.dayon.backend.dto.CheckInRequest;
import com.example.dayon.backend.dto.CheckInResponse;
import com.example.dayon.backend.dto.StaffEventSummary;
import com.example.dayon.backend.security.StaffPrincipal;
import com.example.dayon.backend.service.CheckInService;
import com.example.dayon.backend.service.StaffEventService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/staff")
public class StaffController {

    private final StaffEventService staffEvents;
    private final CheckInService checkIns;

    public StaffController(StaffEventService staffEvents, CheckInService checkIns) {
        this.staffEvents = staffEvents;
        this.checkIns = checkIns;
    }

    @GetMapping("/events")
    public List<StaffEventSummary> events() {
        return staffEvents.listEvents();
    }

    @GetMapping("/events/{eventId}/registrations")
    public AttendeeListResponse attendees(@PathVariable UUID eventId,
                                          @RequestParam(required = false) String search) {
        return staffEvents.attendees(eventId, search);
    }

    @PostMapping("/events/{eventId}/check-in")
    public CheckInResponse checkIn(@PathVariable UUID eventId,
                                   @Valid @RequestBody CheckInRequest request,
                                   @AuthenticationPrincipal StaffPrincipal staff) {
        return checkIns.checkIn(eventId, request.ticketCode(), staff);
    }
}