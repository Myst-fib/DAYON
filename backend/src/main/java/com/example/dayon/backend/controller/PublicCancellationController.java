package com.example.dayon.backend.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.RegistrationResponse;
import com.example.dayon.backend.dto.TicketLookupRequest;
import com.example.dayon.backend.service.CancellationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/public/tickets")
public class PublicCancellationController {

    private final CancellationService cancellation;

    public PublicCancellationController(CancellationService cancellation) {
        this.cancellation = cancellation;
    }

    @PostMapping("/cancel")
    public RegistrationResponse cancel(@Valid @RequestBody TicketLookupRequest request) {
        return cancellation.cancelOwn(request.ticketCode(), request.email());
    }
}