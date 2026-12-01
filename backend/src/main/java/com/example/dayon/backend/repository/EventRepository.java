package com.example.dayon.backend.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.dayon.backend.entity.Event;
import com.example.dayon.backend.entity.EventStatus;

public interface EventRepository extends JpaRepository<Event, UUID> {
    List<Event> findByStatusOrderByStartAtAsc(EventStatus status);
}