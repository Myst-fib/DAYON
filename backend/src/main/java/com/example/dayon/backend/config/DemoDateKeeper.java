package com.example.dayon.backend.config;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Map;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.dayon.backend.repository.EventRepository;

/**
 * Demo mode: keeps the two seeded events dated today (Cebu time), so a reviewer can test
 * registration, the waitlist, and check-in on any day. Switched on with APP_DEMO_KEEP_MEETUP_TODAY=true.
 */
@Component
@ConditionalOnProperty(name = "app.demo.keep-meetup-today", havingValue = "true")
public class DemoDateKeeper {

    private static final ZoneId MANILA = ZoneId.of("Asia/Manila");
    // event title -> start hour (24-hour, Cebu time). Every event ends at 11:59 PM.
    private static final Map<String, Integer> START_HOURS = Map.of(
            "Cebu Dev Meetup 2026", 9,
            "Intern Showcase Night", 10);

    private final EventRepository events;

    public DemoDateKeeper(EventRepository events) {
        this.events = events;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 5 0 * * *", zone = "Asia/Manila")
    @Transactional
    public void moveToToday() {
        LocalDate today = LocalDate.now(MANILA);
        Instant end = today.atTime(23, 59).atZone(MANILA).toInstant();
        START_HOURS.forEach((title, hour) -> {
            Instant start = today.atTime(hour, 0).atZone(MANILA).toInstant();
            events.findFirstByTitle(title).ifPresent(e -> {
                if (!start.equals(e.getStartAt()) || !end.equals(e.getEndAt())) {
                    e.setStartAt(start);
                    e.setEndAt(end);
                    events.save(e);
                }
            });
        });
    }
}