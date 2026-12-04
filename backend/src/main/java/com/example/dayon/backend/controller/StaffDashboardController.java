package com.example.dayon.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dayon.backend.dto.DashboardEvent;
import com.example.dayon.backend.service.DashboardService;

@RestController
@RequestMapping("/api/staff")
public class StaffDashboardController {

    private final DashboardService dashboard;

    public StaffDashboardController(DashboardService dashboard) {
        this.dashboard = dashboard;
    }

    @GetMapping("/dashboard")
    public List<DashboardEvent> dashboard() {
        return dashboard.upcoming();
    }
}