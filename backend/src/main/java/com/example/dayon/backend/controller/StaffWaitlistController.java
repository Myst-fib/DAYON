package com.example.dayon.backend.controller;

import java.util.UUID;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.AttendeeRow;
import com.example.dayon.backend.security.StaffPrincipal;
import com.example.dayon.backend.service.WaitlistService;

@RestController
@RequestMapping("/api/staff/events/{eventId}/waitlist")
public class StaffWaitlistController {

    private final WaitlistService waitlist;

    public StaffWaitlistController(WaitlistService waitlist) {
        this.waitlist = waitlist;
    }

    @PostMapping("/promote")
    public AttendeeRow promote(@PathVariable UUID eventId, @AuthenticationPrincipal StaffPrincipal staff) {
        return waitlist.promoteNext(eventId, staff);
    }
}