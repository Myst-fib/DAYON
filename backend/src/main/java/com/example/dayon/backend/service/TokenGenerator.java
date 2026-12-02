package com.example.dayon.backend.service;

import java.security.SecureRandom;
import java.util.Base64;

import org.springframework.stereotype.Component;

@Component
public class TokenGenerator {

    // No 0/O/1/I so codes are easy to read aloud and type
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();

    /** Short human-friendly code, e.g. DAYON-7K3P9QXM */
    public String ticketCode() {
        StringBuilder sb = new StringBuilder("DAYON-");
        for (int i = 0; i < 8; i++) {
            sb.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }

    /** Long unguessable value stored inside the QR code (256 bits of randomness) */
    public String qrToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
    public String sessionToken() {
        return qrToken();
    }
}