package com.lms.controller;

import com.lms.dto.ReturnRequest;
import com.lms.model.Issue;
import com.lms.service.IssueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap; // Import HashMap
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/issues")
public class IssueController {

    @Autowired
    private IssueService issueService;

    // --- ISSUE BOOK ---
    @PostMapping
    public ResponseEntity<Issue> issueBook(
            @RequestParam Integer bookId,
            @RequestParam Long memberId,
            @RequestParam(required = false, defaultValue = "7") Integer days
    ) {
        return ResponseEntity.ok(issueService.issueBook(bookId, memberId, days));
    }

    // --- RETURN BOOK (Fixed) ---
    @PostMapping("/return")
    public ResponseEntity<?> returnBook(@RequestBody ReturnRequest request) {
        Issue issue = issueService.returnBook(request);

        if (issue == null) {
            return ResponseEntity.status(500).body(Map.of("error", "Internal Error: Return failed to save."));
        }

        // FIX: Use HashMap to avoid compilation errors with primitive types
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Book returned successfully");
        response.put("fine", issue.getFine()); // Works automatically for both 'double' and 'Double'
        response.put("finePaid", issue.isFinePaid());

        return ResponseEntity.ok(response);
    }

    // --- LISTS ---
    @GetMapping("/active")
    public ResponseEntity<List<Issue>> getAllActiveIssues() {
        return ResponseEntity.ok(issueService.getAllActiveIssues());
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<Issue>> getAllOverdueIssues() {
        return ResponseEntity.ok(issueService.getAllOverdueIssues());
    }

    @GetMapping("/returned")
    public ResponseEntity<List<Issue>> getAllReturnedIssues() {
        return ResponseEntity.ok(issueService.getAllReturnedIssues());
    }

    // --- STUDENT HISTORY ---
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Issue>> getStudentHistory(@PathVariable Long studentId) {
        return ResponseEntity.ok(issueService.getHistoryForMember(studentId));
    }
}