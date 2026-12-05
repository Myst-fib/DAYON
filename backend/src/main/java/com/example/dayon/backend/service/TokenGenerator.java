package com.example.dayon.backend.service;

import java.security.SecureRandom;
import java.util.Base64;

import org.springframework.stereotype.Component;

@Component
public class TokenGenerator {

    // No 0/O/1/I so codes are easy to read aloud and type
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int CODE_LENGTH = 10; // 32^10 = 2^50 possibilities
    private final SecureRandom random = new SecureRandom();

    /** Random ticket code, e.g. DAYON-7K3P9QXM2B. Printed on the ticket and stored in the QR code. */
    public String ticketCode() {
        StringBuilder sb = new StringBuilder("DAYON-");
        for (int i = 0; i < CODE_LENGTH; i++) {
            sb.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }

    /** Long random value (256 bits). Also used for staff login session tokens. */
    public String qrToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String sessionToken() {
        return qrToken();
    }
}