package com.lms.service;

import com.lms.model.Issue;
import com.lms.model.Notification; // Import
import com.lms.repository.IssueRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class FineScheduler {

    @Autowired private IssueRepository issueRepo;

    // --- 1. INJECT NOTIFICATION SERVICE ---
    @Autowired private NotificationService notificationService;

    @Scheduled(cron = "0 0 1 * * ?") // 1 AM Daily
    @Transactional
    public void updateOverdueFines() {
        LocalDate today = LocalDate.now();
        List<Issue> overdueIssues = issueRepo.findByActiveTrueAndDueDateBefore(today);

        for (Issue issue : overdueIssues) {
            long daysOverdue = ChronoUnit.DAYS.between(issue.getDueDate(), today);

            if (daysOverdue > 0) {
                double bookPrice = issue.getBook().getPrice() > 0 ? issue.getBook().getPrice() : 100.0;
                double dailyRate = bookPrice * 0.10;

                issue.setFine(daysOverdue * dailyRate);
                issueRepo.save(issue);

                // --- 2. TRIGGER NOTIFICATION (OVERDUE) ---
                // We wrap this in a check to prevent spamming notifications every single day if you prefer
                // For now, we will notify daily to create urgency.
                notificationService.notifyUser(
                        issue.getStudent().getId(),
                        "Overdue Alert: " + issue.getBook().getTitle(),
                        "This book is overdue by " + daysOverdue + " days. Current fine: ₹" + String.format("%.2f", issue.getFine()),
                        Notification.NotificationType.RETURN_OVERDUE,
                        Notification.NotificationPriority.CRITICAL
                );
            }
        }
        System.out.println("✅ Daily fines & notifications updated for " + overdueIssues.size() + " records.");
    }
}