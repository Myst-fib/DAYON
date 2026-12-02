package com.example.dayon.backend.dto;

import java.time.Instant;

public record LoginResponse(String token, Instant expiresAt, String username, String name, String role) { }