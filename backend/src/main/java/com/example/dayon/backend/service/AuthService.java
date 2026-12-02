package com.example.dayon.backend.service;

import java.time.Duration;
import java.time.Instant;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.dto.LoginResponse;
import com.example.dayon.backend.entity.StaffSession;
import com.example.dayon.backend.entity.StaffUser;
import com.example.dayon.backend.repository.StaffSessionRepository;
import com.example.dayon.backend.repository.StaffUserRepository;
import com.example.dayon.backend.security.TokenHasher;

@Service
public class AuthService {

    private static final Duration SESSION_LENGTH = Duration.ofHours(12);

    private final StaffUserRepository staff;
    private final StaffSessionRepository sessions;
    private final PasswordEncoder encoder;
    private final TokenGenerator tokens;
    private final String dummyHash;

    public AuthService(StaffUserRepository staff, StaffSessionRepository sessions,
                       PasswordEncoder encoder, TokenGenerator tokens) {
        this.staff = staff;
        this.sessions = sessions;
        this.encoder = encoder;
        this.tokens = tokens;
        this.dummyHash = encoder.encode("not-a-real-password");
    }

    @Transactional
    public LoginResponse login(String username, String password) {
        StaffUser user = staff.findByUsername(username.trim()).orElse(null);
        // Always run a hash check, so a wrong username takes as long as a wrong password
        boolean passwordOk = encoder.matches(password, user != null ? user.getPasswordHash() : dummyHash);
        if (user == null || !passwordOk) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
        }

        sessions.deleteByExpiresAtBefore(Instant.now());
        String token = tokens.sessionToken();
        Instant expiresAt = Instant.now().plus(SESSION_LENGTH);
        sessions.save(new StaffSession(TokenHasher.sha256Hex(token), user.getId(), expiresAt));

        return new LoginResponse(token, expiresAt, user.getUsername(), user.getName(), user.getRole().name());
    }

    @Transactional
    public void logout(String token) {
        sessions.deleteById(TokenHasher.sha256Hex(token));
    }
}