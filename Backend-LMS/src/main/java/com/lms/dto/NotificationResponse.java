package com.lms.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lms.model.Notification.NotificationPriority;
import com.lms.model.Notification.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class NotificationResponse {
    private Long id;
    private String title;
    private String message;
    private NotificationType type;
    private NotificationPriority priority;
    @JsonProperty("isRead")
    private boolean isRead;
    private String metadata;
    private LocalDateTime timestamp;

    // Add user details if needed by frontend, e.g., for admin views
    // private Long userId;
    // private String userName;
}