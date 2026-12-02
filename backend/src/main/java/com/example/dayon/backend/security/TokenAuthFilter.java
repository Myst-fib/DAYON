package com.example.dayon.backend.security;

import java.io.IOException;
import java.time.Instant;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.dayon.backend.repository.StaffSessionRepository;
import com.example.dayon.backend.repository.StaffUserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class TokenAuthFilter extends OncePerRequestFilter {

    private final StaffSessionRepository sessions;
    private final StaffUserRepository staff;

    public TokenAuthFilter(StaffSessionRepository sessions, StaffUserRepository staff) {
        this.sessions = sessions;
        this.staff = staff;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            sessions.findByTokenHashAndExpiresAtAfter(TokenHasher.sha256Hex(token), Instant.now())
                    .flatMap(s -> staff.findById(s.getStaffUserId()))
                    .ifPresent(user -> {
                        var principal = new StaffPrincipal(
                                user.getId(), user.getUsername(), user.getName(), user.getRole());
                        var auth = new UsernamePasswordAuthenticationToken(
                                principal, null,
                                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    });
        }
        chain.doFilter(request, response);
    }
}