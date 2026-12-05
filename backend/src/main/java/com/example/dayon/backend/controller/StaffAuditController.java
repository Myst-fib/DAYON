package com.example.dayon.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.AuditEntry;
import com.example.dayon.backend.service.AuditService;

@RestController
@RequestMapping("/api/staff/audit-log")
public class StaffAuditController {

    private final AuditService audit;

    public StaffAuditController(AuditService audit) {
        this.audit = audit;
    }

    @GetMapping
    public List<AuditEntry> list(@RequestParam(required = false) String action,
                                 @RequestParam(defaultValue = "200") int limit) {
        return audit.recent(action, Math.max(1, Math.min(limit, 500)));
    }
}