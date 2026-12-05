package com.example.dayon.backend.controller;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.EventAdminRequest;
import com.example.dayon.backend.dto.StaffEventDetail;
import com.example.dayon.backend.security.StaffPrincipal;
import com.example.dayon.backend.service.EventAdminService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/staff/events")
public class StaffEventAdminController {

    private final EventAdminService service;

    public StaffEventAdminController(EventAdminService service) {
        this.service = service;
    }

    @GetMapping("/{id}")
    public StaffEventDetail get(@PathVariable UUID id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StaffEventDetail create(@Valid @RequestBody EventAdminRequest request,
                                   @AuthenticationPrincipal StaffPrincipal staff) {
        return service.create(request, staff);
    }

    @PutMapping("/{id}")
    public StaffEventDetail update(@PathVariable UUID id, @Valid @RequestBody EventAdminRequest request,
                                   @AuthenticationPrincipal StaffPrincipal staff) {
        return service.update(id, request, staff);
    }
}