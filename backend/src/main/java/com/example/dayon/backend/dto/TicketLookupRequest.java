package com.example.dayon.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record TicketLookupRequest(
        @NotBlank(message = "Ticket code is required") String ticketCode,
        @NotBlank(message = "Email is required") String email) {
}