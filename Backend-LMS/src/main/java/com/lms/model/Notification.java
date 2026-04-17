package com.lms.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user; // The recipient

    private String title;
    private String message;

    @Enumerated(EnumType.STRING)
    private NotificationType type;

    @Enumerated(EnumType.STRING)
    private NotificationPriority priority;

    private boolean isRead;

    // Optional metadata for frontend redirection (e.g., Book ID to click on)
    private String metadata;

    @CreationTimestamp
    private LocalDateTime timestamp;

    public enum NotificationType {
        LOW_STOCK, DAMAGED, ISSUE_REQUEST, RETURN_DUE, RETURN_OVERDUE,
        LIBRARIAN_REQUEST, STUDENT_REQUEST, NEW_ARRIVAL, GENERAL
    }

    public enum NotificationPriority {
        LOW, MEDIUM, HIGH, CRITICAL
    }
}