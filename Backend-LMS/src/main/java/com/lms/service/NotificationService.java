package com.lms.service;

import com.lms.dto.NotificationResponse;
import com.lms.model.Notification;
import java.util.List;

public interface NotificationService {

    void notifyUser(Long userId, String title, String message,
                    Notification.NotificationType type,
                    Notification.NotificationPriority priority);

    // --- FIX: Add 'type' parameter here ---
    void notifyAdmins(String title, String message,
                      Notification.NotificationType type,
                      Notification.NotificationPriority priority);

    List<NotificationResponse> getUserNotifications(Long userId);

    void markAsRead(Long notificationId);

    void markAllAsRead(Long userId);

    void deleteNotification(Long id);
}