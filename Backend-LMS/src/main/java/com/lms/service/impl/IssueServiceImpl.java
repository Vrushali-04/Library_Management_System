package com.lms.service.impl;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import com.lms.service.IssueService;
import com.lms.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lms.dto.ReturnRequest;
import com.lms.model.Book;
import com.lms.model.Issue;
import com.lms.model.Notification;
import com.lms.model.User;
import com.lms.repository.BookRepository;
import com.lms.repository.IssueRepository;
import com.lms.repository.UserRepository;

@Service
public class IssueServiceImpl implements IssueService {

    @Autowired private IssueRepository issueRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private BookRepository bookRepo;
    @Autowired private NotificationService notificationService;

    private static final int DEFAULT_LOAN_DAYS = 7;
    private static final double DAILY_FINE_PERCENTAGE = 0.10;

    @Override
    @Transactional
    public Issue issueBook(Integer bookId, Long studentId, Integer days) {
        Book book = bookRepo.findById(bookId).orElseThrow(() -> new RuntimeException("Book not found"));

        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Book is Out of Stock.");
        }

        User student = userRepo.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));

        // --- 1. MEMBERSHIP CHECK ---
        boolean hasPlan = student.getPlan() != null;

        if (hasPlan && student.getPlanEndDate() != null && student.getPlanEndDate().isBefore(java.time.LocalDateTime.now())) {
            throw new RuntimeException("Membership has expired. Please renew.");
        }

        if (book.isPremium()) {
            if (!hasPlan || !student.getPlan().isHasPremiumAccess()) {
                throw new RuntimeException("This is a Premium Book. Upgrade your plan to borrow it.");
            }
        }

        // --- 2. ACTIVE LOAN LIMIT (Fixed Rule) ---
        // Plan Members (Any Plan): Max 3 Active
        // Non-Plan: Max 2 Active
        int maxActive = hasPlan ? 3 : 2;

        long activeLoans = issueRepo.countActiveLoansByStudent(studentId);
        if (activeLoans >= maxActive) {
            throw new RuntimeException("Active Limit Reached: You can only hold " + maxActive + " books at a time.");
        }

        // --- 3. MONTHLY LIMIT (Dynamic from Plan) ---
        // Plan Members: Use Plan Limit (e.g., 5, 10, 15)
        // Non-Plan: Default 2
        int monthlyLimit = 2;
        if (hasPlan && student.getPlan().getMaxBooksAllowed() > 0) {
            monthlyLimit = student.getPlan().getMaxBooksAllowed();
        }

        LocalDate now = LocalDate.now();
        long monthlyLoans = issueRepo.countMonthlyLoansByStudent(studentId, now.getMonthValue(), now.getYear());

        if (monthlyLoans >= monthlyLimit) {
            throw new RuntimeException("Monthly Quota Reached: Your plan allows " + monthlyLimit + " book issues per month.");
        }

        // --- 4. ISSUE BOOK ---
        int dueDays = (days != null && days > 0) ? days : DEFAULT_LOAN_DAYS;

        Issue issue = Issue.builder()
                .book(book)
                .student(student)
                .issueDate(now)
                .dueDate(now.plusDays(dueDays))
                .active(true)
                .fine(0.0)
                .finePaid(false)
                .build();

        // Update Stock
        book.setIssuedCopies(book.getIssuedCopies() + 1);
        int available = book.getTotalCopies() - book.getIssuedCopies();

        if (available <= 0) book.setAvailability("OUT_OF_STOCK");
        bookRepo.save(book);

        Issue savedIssue = issueRepo.save(issue);

        // Notifications
        notificationService.notifyUser(
                student.getId(),
                "Book Issued",
                "You have borrowed: " + book.getTitle(),
                Notification.NotificationType.NEW_ARRIVAL,
                Notification.NotificationPriority.MEDIUM
        );

        // Low Stock Alert (Critical: 1 or 0)
        if (available <= 2) {
            notificationService.notifyAdmins(
                    "Low Stock Alert",
                    "The book '" + book.getTitle() + "' is running low. Only " + available + " copies remaining.",
                    Notification.NotificationType.LOW_STOCK,
                    Notification.NotificationPriority.HIGH
            );
        }

        return savedIssue;
    }

    @Override
    @Transactional
    public Issue returnBook(ReturnRequest request) {
        Issue issue = issueRepo.findById(request.getIssueId())
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        if (!issue.isActive()) {
            throw new RuntimeException("Issue is already closed.");
        }

        // 1. Calculate Fine & Dates
        LocalDate returnedDate = request.getReturnDate() != null ? request.getReturnDate() : LocalDate.now();
        issue.setReturnDate(returnedDate);

        double fine = 0.0;
        if (returnedDate.isAfter(issue.getDueDate())) {
            long daysLate = ChronoUnit.DAYS.between(issue.getDueDate(), returnedDate);
            double price = issue.getBook().getPrice() > 0 ? issue.getBook().getPrice() : 100.0;
            fine = daysLate * (price * 0.10); // 10% daily fine
        }
        issue.setFine(fine);

        // 2. Handle Payment
        User student = issue.getStudent();
        if (fine > 0) {
            if (request.isPayFineNow()) {
                issue.setFinePaid(true);
            } else {
                issue.setFinePaid(false);
                double currentDebt = student.getPendingFine() != null ? student.getPendingFine() : 0.0;
                student.setPendingFine(currentDebt + fine);
                userRepo.save(student);
            }
        } else {
            issue.setFinePaid(true);
        }

        // 3. Update Inventory
        Book book = issue.getBook();
        book.setIssuedCopies(Math.max(0, book.getIssuedCopies() - 1));
        book.setAvailability("AVAILABLE");
        bookRepo.save(book);

        // 4. Save & Close Issue
        issue.setActive(false);
        Issue savedIssue = issueRepo.save(issue);

        // 5. Notifications
        try {
            if (fine > 0) {
                notificationService.notifyUser(student.getId(), "Returned with Fine", "Fine: " + fine, Notification.NotificationType.RETURN_OVERDUE, Notification.NotificationPriority.HIGH);
            } else {
                notificationService.notifyUser(student.getId(), "Book Returned", "Returned on time.", Notification.NotificationType.GENERAL, Notification.NotificationPriority.LOW);
            }
        } catch (Exception e) {}

        return savedIssue;
    }

    @Override
    @Transactional
    public void collectFine(Long studentId) {
        User student = userRepo.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        student.setPendingFine(0.0);
        userRepo.save(student);
        notificationService.notifyUser(
                student.getId(),
                "Dues Cleared",
                "Your outstanding library fines have been collected.",
                Notification.NotificationType.GENERAL,
                Notification.NotificationPriority.LOW
        );
    }

    @Override public List<Issue> getAllActiveIssues() { return issueRepo.findByActiveTrue(); }
    @Override public List<Issue> getAllOverdueIssues() { return issueRepo.findByActiveTrueAndDueDateBefore(LocalDate.now()); }
    @Override public List<Issue> getAllReturnedIssues() { return issueRepo.findByActiveFalse(); }
    @Override public List<Issue> getHistoryForMember(Long memberId) { return issueRepo.findByStudent_Id(memberId); }
    @Override public Issue getById(Long id) { return issueRepo.findById(id).orElseThrow(() -> new RuntimeException("Issue not found")); }
}