package com.example.dayon.backend.mail;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class MailtrapSender {

    private static final Logger log = LoggerFactory.getLogger(MailtrapSender.class);

    private final boolean enabled;
    private final String token;
    private final String inboxId;
    private final String from;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public MailtrapSender(@Value("${app.mail.enabled:false}") boolean enabled,
                          @Value("${app.mail.mailtrap.token:}") String token,
                          @Value("${app.mail.mailtrap.inbox-id:}") String inboxId,
                          @Value("${app.mail.from:no-reply@dayon.example}") String from) {
        this.enabled = enabled;
        this.token = token;
        this.inboxId = inboxId;
        this.from = from;
    }

    /** True only when email is switched on and both Mailtrap settings are present. */
    public boolean ready() {
        return enabled && !token.isBlank() && !inboxId.isBlank();
    }

    public void send(String to, String subject, String text, String html, byte[] inlinePng)
            throws IOException, InterruptedException {
        StringBuilder json = new StringBuilder("{");
        json.append("\"from\":{\"email\":").append(q(from)).append(",\"name\":\"Dayon\"},");
        json.append("\"to\":[{\"email\":").append(q(to)).append("}],");
        json.append("\"subject\":").append(q(subject)).append(',');
        json.append("\"text\":").append(q(text)).append(',');
        json.append("\"html\":").append(q(html)).append(',');
        json.append("\"category\":\"Dayon tickets\"");
        if (inlinePng != null) {
            json.append(",\"attachments\":[{\"content\":")
                .append(q(Base64.getEncoder().encodeToString(inlinePng)))
                .append(",\"filename\":\"ticket-qr.png\",\"type\":\"image/png\",")
                .append("\"disposition\":\"inline\",\"content_id\":\"ticket-qr\"}]");
        }
        json.append('}');

        HttpRequest request = HttpRequest.newBuilder(URI.create("https://sandbox.api.mailtrap.io/api/send/" + inboxId))
                .timeout(Duration.ofSeconds(20))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.toString(), StandardCharsets.UTF_8))
                .build();

        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 300) {
            String body = response.body() == null ? "" : response.body();
            log.warn("Mailtrap answered {} for a ticket email: {}", response.statusCode(),
                    body.length() > 300 ? body.substring(0, 300) : body);
        }
    }

    /** Wraps a value as a JSON string, escaping what JSON requires. */
    private static String q(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
                    else sb.append(c);
                }
            }
        }
        return sb.append('"').toString();
    }
}