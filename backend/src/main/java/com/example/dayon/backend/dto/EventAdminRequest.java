package com.example.dayon.backend.dto;

import java.time.Instant;

import com.example.dayon.backend.entity.EventStatus;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record EventAdminRequest(
        @NotBlank(message = "Title is required") @Size(max = 200, message = "Title is too long") String title,
        @Size(max = 2000, message = "Description is too long") String description,
        @NotBlank(message = "Venue is required") @Size(max = 200, message = "Venue is too long") String venue,
        @NotNull(message = "Start time is required") Instant startAt,
        @NotNull(message = "End time is required") Instant endAt,
        @NotNull(message = "Capacity is required") @Min(value = 1, message = "Capacity must be at least 1") Integer capacity,
        @NotNull(message = "Status is required") EventStatus status) { }