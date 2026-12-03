package com.example.dayon.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistrationRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 150, message = "Full name is too long")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 254, message = "Email is too long")
        String email,

        @NotNull(message = "Enter an 11-digit mobile number starting with 09")
        @Pattern(regexp = "^09[0-9]{9}$", message = "Enter an 11-digit mobile number starting with 09")
        String mobile,

        Boolean joinWaitlist) {
}