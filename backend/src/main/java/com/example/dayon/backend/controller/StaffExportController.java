package com.example.dayon.backend.controller;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.service.CsvExportService;

@RestController
@RequestMapping("/api/staff/events")
public class StaffExportController {

    private final CsvExportService csv;

    public StaffExportController(CsvExportService csv) {
        this.csv = csv;
    }

    @GetMapping("/{eventId}/export.csv")
    public ResponseEntity<byte[]> export(@PathVariable UUID eventId) {
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"attendees.csv\"")
                .body(csv.attendees(eventId));
    }
}