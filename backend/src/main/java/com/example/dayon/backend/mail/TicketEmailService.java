package com.example.dayon.backend.mail;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class TicketEmailService {

    private static final Logger log = LoggerFactory.getLogger(TicketEmailService.class);
    private static final ZoneId MANILA = ZoneId.of("Asia/Manila");
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("EEE, MMM d, h:mm a", Locale.ENGLISH);
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH);

    private final MailtrapSender sender;
    private final QrImageService qr;
    private final String publicUrl;

    public TicketEmailService(MailtrapSender sender, QrImageService qr,
                              @Value("${app.public-url:http://localhost:5173}") String publicUrl) {
        this.sender = sender;
        this.qr = qr;
        this.publicUrl = publicUrl.replaceAll("/+$", "");
    }

    /** Runs in the background, and only after the registration has been saved. A failure never affects the registration. */
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void on(TicketEmail mail) {
        if (!sender.ready()) {
            return;
        }
        try {
            boolean withQr = mail.kind() != TicketEmail.Kind.WAITLISTED;
            String when = DATE_TIME.format(mail.startAt().atZone(MANILA)) + " to " + TIME.format(mail.endAt().atZone(MANILA));
            String link = publicUrl + "/find-ticket?code=" + URLEncoder.encode(mail.ticketCode(), StandardCharsets.UTF_8);

            String subject;
            String headline;
            String intro;
            switch (mail.kind()) {
                case WAITLISTED -> {
                    subject = "You're on the waitlist for " + mail.eventTitle();
                    headline = "You're #" + mail.waitlistPosition() + " on the waitlist";
                    intro = "Thanks, " + firstName(mail.fullName()) + ". The event is full for now. We'll email you if a spot opens.";
                }
                case PROMOTED -> {
                    subject = "You're in! Your spot for " + mail.eventTitle() + " is confirmed";
                    headline = "Good news, a spot opened up";
                    intro = firstName(mail.fullName()) + ", you were promoted from the waitlist. Show the QR code below at the door.";
                }
                default -> {
                    subject = "Your Dayon ticket for " + mail.eventTitle();
                    headline = "You're registered, " + firstName(mail.fullName());
                    intro = "Show the QR code below at the door.";
                }
            }

            sender.send(mail.to(), subject,
                    text(headline, intro, mail, when, link),
                    html(headline, intro, mail, when, link, withQr),
                    withQr ? qr.png(mail.ticketCode(), 300) : null);
        } catch (Exception ex) {
            log.warn("Could not send the {} email for ticket {}: {}", mail.kind(), mail.ticketCode(), ex.toString());
        }
    }

    private String text(String headline, String intro, TicketEmail m, String when, String link) {
        return headline + "\n\n" + intro + "\n\n"
                + "Event: " + m.eventTitle() + "\n"
                + "When: " + when + "\n"
                + "Where: " + m.venue() + "\n"
                + "Ticket code: " + m.ticketCode() + "\n\n"
                + "Open your ticket: " + link + "\n"
                + "(You will need the email address you registered with.)\n";
    }

    private String html(String headline, String intro, TicketEmail m, String when, String link, boolean withQr) {
        String qrBlock = withQr
                ? "<p style=\"text-align:center;margin:22px 0 6px\"><img src=\"cid:ticket-qr\" width=\"200\" height=\"200\" "
                  + "alt=\"Ticket QR code\" style=\"border:1px solid #cde6e1;border-radius:12px;padding:8px\"></p>"
                : "";
        return "<div style=\"background:#f2faf8;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#0b2b2a\">"
             + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #cde6e1;border-radius:16px;overflow:hidden\">"
             + "<tr><td style=\"background:#0f766e;color:#ffffff;padding:18px 24px;font-size:22px;font-weight:bold;letter-spacing:3px\">DAY<span style=\"color:#ffd27a\">ON</span></td></tr>"
             + "<tr><td style=\"padding:24px\">"
             + "<h1 style=\"margin:0 0 8px;font-size:22px\">" + esc(headline) + "</h1>"
             + "<p style=\"margin:0 0 20px;color:#4f6f6c;line-height:1.5\">" + esc(intro) + "</p>"
             + "<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;background:#f2faf8;border-radius:12px\"><tr><td style=\"padding:16px\">"
             + "<div style=\"font-size:18px;font-weight:bold\">" + esc(m.eventTitle()) + "</div>"
             + "<div style=\"margin-top:6px;color:#4f6f6c\">" + esc(when) + "</div>"
             + "<div style=\"color:#4f6f6c\">" + esc(m.venue()) + "</div>"
             + "</td></tr></table>"
             + qrBlock
             + "<p style=\"text-align:center;margin:6px 0 20px;font-family:Consolas,monospace;font-size:20px;font-weight:bold;letter-spacing:2px\">" + esc(m.ticketCode()) + "</p>"
             + "<p style=\"text-align:center;margin:0 0 8px\"><a href=\"" + esc(link) + "\" style=\"display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px\">Open my ticket</a></p>"
             + "<p style=\"text-align:center;margin:0;color:#4f6f6c;font-size:13px\">You'll need the email address you registered with.</p>"
             + "</td></tr>"
             + "<tr><td style=\"padding:14px 24px;background:#f2faf8;color:#4f6f6c;font-size:12px\">Sent by Dayon event registration.</td></tr>"
             + "</table></div>";
    }

    private static String firstName(String fullName) {
        String[] parts = fullName.trim().split("\\s+");
        return parts.length == 0 ? fullName : parts[0];
    }

    /** Attendee names and event titles are typed by people, so they are escaped before going into the HTML. */
    private static String esc(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }
}