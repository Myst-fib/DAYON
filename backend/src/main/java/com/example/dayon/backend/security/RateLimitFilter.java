package com.example.dayon.backend.security;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/** Simple fixed-window rate limiter, kept in memory. Limits reset when the app restarts. */
public class RateLimitFilter extends OncePerRequestFilter {

    private record Window(long start, int count) { }

    private static final long MINUTE = 60_000L;
    private static final Pattern CHECK_IN = Pattern.compile("^/api/staff/events/[^/]+/check-in$");

    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        long retryAfter = 0;
        if ("POST".equals(request.getMethod())) {
            String path = request.getRequestURI();
            String ip = clientIp(request);
            if (path.equals("/api/public/tickets/lookup") || path.equals("/api/public/tickets/cancel")) {
                retryAfter = Math.max(hit("lookup:ip:" + ip, 20, MINUTE), hit("lookup:all", 300, MINUTE));
            } else if (CHECK_IN.matcher(path).matches()) {
                retryAfter = hit("checkin:" + staffKey(ip), 60, MINUTE);
            } else if (path.equals("/api/auth/login")) {
                retryAfter = hit("login:ip:" + ip, 10, MINUTE);
            }
        }
        if (retryAfter > 0) {
            tooManyRequests(response, retryAfter);
            return;
        }
        chain.doFilter(request, response);
    }

    /** Returns 0 when the request is allowed, or how many seconds to wait when the limit is exceeded. */
    private long hit(String key, int limit, long windowMs) {
        long now = System.currentTimeMillis();
        if (windows.size() > 5000) {
            windows.entrySet().removeIf(e -> now - e.getValue().start() > 2 * MINUTE);
        }
        Window w = windows.compute(key, (k, old) ->
                old == null || now - old.start() >= windowMs
                        ? new Window(now, 1)
                        : new Window(old.start(), old.count() + 1));
        return w.count() > limit ? (w.start() + windowMs - now + 999) / 1000 : 0;
    }

    private String staffKey(String fallbackIp) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof StaffPrincipal p) {
            return p.id().toString();
        }
        return "ip:" + fallbackIp;
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private void tooManyRequests(HttpServletResponse response, long seconds) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setHeader("Retry-After", String.valueOf(seconds));
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("{\"status\":429,\"message\":\"Too many attempts. Please wait "
                + seconds + " seconds and try again.\"}");
    }
}