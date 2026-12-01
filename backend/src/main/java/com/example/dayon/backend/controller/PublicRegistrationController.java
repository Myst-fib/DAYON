package com.example.dayon.backend.controller;

import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;  
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.RegistrationRequest;
import com.example.dayon.backend.dto.RegistrationResponse;
import com.example.dayon.backend.service.RegistrationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/public")
public class PublicRegistrationController {

    private final RegistrationService registrationService;

    public PublicRegistrationController(RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @PostMapping("/events/{eventId}/registrations")
    @ResponseStatus(HttpStatus.CREATED)
    public RegistrationResponse register(@PathVariable UUID eventId,
                                         @Valid @RequestBody RegistrationRequest request) {
        return registrationService.register(eventId, request);
    }
    @GetMapping("/tickets/{ticketCode}")
    public RegistrationResponse lookup(@PathVariable String ticketCode) {
        return registrationService.lookup(ticketCode);
    }
}