package com.example.dayon.backend.security;

import java.util.UUID;

import com.example.dayon.backend.entity.StaffRole;

public record StaffPrincipal(UUID id, String username, String name, StaffRole role) { }