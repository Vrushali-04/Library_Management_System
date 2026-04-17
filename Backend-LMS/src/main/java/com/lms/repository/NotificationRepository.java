package com.lms.repository;

import com.lms.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Get all notifications for a specific user, sorted by newest first
    List<Notification> findByUser_IdOrderByTimestampDesc(Long userId);

    // Count unread
    long countByUser_IdAndIsReadFalse(Long userId);
}