package com.lms.service.impl;

import com.lms.dto.NotificationResponse;
import com.lms.model.Notification;
import com.lms.model.User;
import com.lms.repository.NotificationRepository;
import com.lms.repository.UserRepository;
import com.lms.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationServiceImpl implements NotificationService {

    @Autowired private NotificationRepository notificationRepo;
    @Autowired private UserRepository userRepo;

    @Override
    public void notifyUser(Long userId, String title, String message,
                           Notification.NotificationType type,
                           Notification.NotificationPriority priority) {
        User user = userRepo.findById(userId).orElse(null);
        if (user == null) return;
        createAndSave(user, title, message, type, priority);
    }

    @Override
    public void notifyAdmins(String title, String message,
                             Notification.NotificationType type,
                             Notification.NotificationPriority priority) {

        // 1. Fetch all users and filter in Java to be safe with Enums
        List<User> staff = userRepo.findAll().stream()
                .filter(u -> {
                    String role = u.getRole().name();
                    return role.equalsIgnoreCase("ADMIN") ||
                            role.equalsIgnoreCase("LIBRARIAN") ||
                            role.equalsIgnoreCase("ROLE_ADMIN") ||
                            role.equalsIgnoreCase("ROLE_LIBRARIAN");
                })
                .collect(Collectors.toList());

        // 2. Debug Log (Check your console if this prints 0)
        if (staff.isEmpty()) {
            System.out.println("⚠️ WARNING: No Admins or Librarians found to notify regarding: " + title);
        }

        // 3. Send Notification
        for (User user : staff) {
            createAndSave(user, title, message, type, priority);
        }
    }

    private void createAndSave(User user, String title, String message, Notification.NotificationType type, Notification.NotificationPriority priority) {
        Notification note = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .priority(priority)
                .isRead(false)
                .build();
        notificationRepo.save(note);
    }

    @Override
    public List<NotificationResponse> getUserNotifications(Long userId) {
        return notificationRepo.findByUser_IdOrderByTimestampDesc(userId).stream()
                .map(n -> new NotificationResponse(
                        n.getId(), n.getTitle(), n.getMessage(), n.getType(), n.getPriority(),
                        n.isRead(), n.getMetadata(), n.getTimestamp()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepo.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepo.save(n);
        });
    }

    @Override
    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> list = notificationRepo.findByUser_IdOrderByTimestampDesc(userId);
        list.forEach(n -> n.setRead(true));
        notificationRepo.saveAll(list);
    }

    @Override
    public void deleteNotification(Long id) {
        notificationRepo.deleteById(id);
    }
}