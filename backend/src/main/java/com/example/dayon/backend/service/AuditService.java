package com.example.dayon.backend.service;

import java.sql.Types;
import java.util.List;
import java.util.UUID;

import javax.sql.DataSource;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.dayon.backend.dto.AuditEntry;

@Service
public class AuditService {

    private static final String INSERT =
            "insert into audit_log (actor_id, action, entity_type, entity_id, details) "
          + "values (?, ?, ?, ?, jsonb_build_object('text', ?::text))";

    private final JdbcTemplate jdbc;

    public AuditService(DataSource dataSource) {
        this.jdbc = new JdbcTemplate(dataSource);
    }

    /** Joins the caller's transaction, so the action and its log entry succeed or fail together. */
    public void record(UUID actorId, String action, String entityType, UUID entityId, String description) {
        jdbc.update(INSERT, ps -> {
            if (actorId == null) ps.setNull(1, Types.OTHER); else ps.setObject(1, actorId);
            ps.setString(2, action);
            ps.setString(3, entityType);
            if (entityId == null) ps.setNull(4, Types.OTHER); else ps.setObject(4, entityId);
            ps.setString(5, description);
        });
    }

    @Transactional(readOnly = true)
    public List<AuditEntry> recent(String action, int limit) {
        boolean filtered = action != null && !action.isBlank();
        String sql = "select a.id, a.created_at, a.action, a.entity_type, a.entity_id, "
                   + "a.details->>'text' as description, s.name as actor_name "
                   + "from audit_log a left join staff_users s on s.id = a.actor_id "
                   + (filtered ? "where a.action = ? " : "")
                   + "order by a.created_at desc, a.id desc limit ?";
        Object[] args = filtered ? new Object[] { action, limit } : new Object[] { limit };
        return jdbc.query(sql, (rs, i) -> new AuditEntry(
                rs.getLong("id"),
                rs.getTimestamp("created_at").toInstant(),
                rs.getString("actor_name") == null ? "Attendee (self-service)" : rs.getString("actor_name"),
                rs.getString("action"),
                rs.getString("entity_type"),
                rs.getObject("entity_id", UUID.class),
                rs.getString("description")), args);
    }
}