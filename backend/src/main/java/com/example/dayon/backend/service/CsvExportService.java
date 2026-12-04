package com.example.dayon.backend.service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.dayon.backend.entity.Registration;
import com.example.dayon.backend.entity.RegistrationStatus;
import com.example.dayon.backend.repository.EventRepository;
import com.example.dayon.backend.repository.RegistrationRepository;

@Service
public class CsvExportService {

    private static final ZoneId MANILA = ZoneId.of("Asia/Manila");
    private static final DateTimeFormatter STAMP = DateTimeFormatter.ofPattern("yyyy-MM-dd h:mm a", Locale.ENGLISH);
    private static final Map<RegistrationStatus, String> LABELS = Map.of(
            RegistrationStatus.CONFIRMED, "Confirmed",
            RegistrationStatus.CHECKED_IN, "Checked in",
            RegistrationStatus.WAITLISTED, "Waitlisted",
            RegistrationStatus.CANCELLED, "Cancelled");

    private final EventRepository events;
    private final RegistrationRepository registrations;

    public CsvExportService(EventRepository events, RegistrationRepository registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    @Transactional(readOnly = true)
    public byte[] attendees(UUID eventId) {
        events.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        StringBuilder out = new StringBuilder("\uFEFF"); // UTF-8 marker, so Excel shows accents correctly
        row(out, "Full name", "Email", "Mobile", "Ticket code", "Status", "Waitlist position",
                "Registered at", "Checked in at");

        int position = 0;
        for (Registration r : registrations.findByEventIdOrderByRegisteredAtAsc(eventId)) {
            String waitlistPosition = r.getStatus() == RegistrationStatus.WAITLISTED
                    ? String.valueOf(++position) : "";
            row(out, guard(r.getFullName()), guard(r.getEmail()), mobile(r.getMobile()), r.getTicketCode(),
                    LABELS.get(r.getStatus()), waitlistPosition, stamp(r.getRegisteredAt()), stamp(r.getCheckedInAt()));
        }
        return out.toString().getBytes(StandardCharsets.UTF_8);
    }

    private static void row(StringBuilder out, String... cells) {
        for (int i = 0; i < cells.length; i++) {
            if (i > 0) out.append(',');
            out.append(escape(cells[i]));
        }
        out.append("\r\n");
    }

    private static String escape(String v) {
        if (v == null) return "";
        boolean quote = v.contains(",") || v.contains("\"") || v.contains("\n") || v.contains("\r");
        String s = v.replace("\"", "\"\"");
        return quote ? "\"" + s + "\"" : s;
    }

    /** A cell starting with = + - @ would run as a formula in a spreadsheet, so it is shown as text. */
    private static String guard(String v) {
        if (v == null || v.isEmpty()) return "";
        char c = v.charAt(0);
        return (c == '=' || c == '+' || c == '-' || c == '@' || c == '\t' || c == '\r') ? "'" + v : v;
    }

    /** Excel drops the leading zero of 09171234567, but ="..." keeps it as text. */
    private static String mobile(String v) {
        return v != null && v.matches("[0-9]+") ? "=\"" + v + "\"" : guard(v);
    }

    private static String stamp(Instant t) {
        return t == null ? "" : STAMP.format(t.atZone(MANILA));
    }
}