package com.lms.controller;

import com.lms.model.User;
import com.lms.repository.BookRepository;
import com.lms.repository.IssueRepository;
import com.lms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatsController {

    private final BookRepository bookRepo;
    private final IssueRepository issueRepo;
    private final UserRepository userRepo;

    @GetMapping("/librarian")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<Map<String, Object>> getLibrarianStats() {
        Map<String, Object> stats = new HashMap<>();

        // 1. Book Stats
        long totalBooks = bookRepo.count();
        // Calculate total 'copies' not just titles (Optional, depends on requirement)
        // long totalCopies = bookRepo.findAll().stream().mapToLong(b -> b.getTotalCopies()).sum();

        // 2. Loan Stats
        long activeLoans = issueRepo.findAll().stream().filter(i -> i.isActive()).count();

        // 3. Overdue Stats
        long overdueCount = issueRepo.findAll().stream()
                .filter(i -> i.isActive() && i.getDueDate().isBefore(LocalDate.now()))
                .count();

        // 4. Pending Requests
        // Assuming we inject RequestRepository if needed, or just skip for now

        stats.put("totalBooks", totalBooks);
        stats.put("activeLoans", activeLoans);
        stats.put("overdueItems", overdueCount);
        stats.put("issuedToday", 0); // Placeholder for complexity reduction

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalStudents = userRepo.findAllByStatus(User.Status.APPROVED).stream()
                .filter(u -> u.getRole() == User.Role.STUDENT).count();

        long totalLibrarians = userRepo.findAllByStatus(User.Status.APPROVED).stream()
                .filter(u -> u.getRole() == User.Role.LIBRARIAN).count();

        stats.put("totalStudents", totalStudents);
        stats.put("totalLibrarians", totalLibrarians);
        stats.put("totalBooks", bookRepo.count());

        return ResponseEntity.ok(stats);
    }
}
