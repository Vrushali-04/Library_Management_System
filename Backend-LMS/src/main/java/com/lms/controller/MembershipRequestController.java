package com.lms.controller;

import com.lms.model.MembershipRequest;
import com.lms.service.MembershipRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/membership-requests")
public class MembershipRequestController {

    @Autowired
    private MembershipRequestService service;

    // Student: Request a plan
    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> createRequest(@RequestParam Long userId, @RequestParam Long planId) {
        service.createRequest(userId, planId);
        return ResponseEntity.ok(Map.of("message", "Request submitted successfully"));
    }

    // Admin: View Pending Queue
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<MembershipRequest>> getPending() {
        return ResponseEntity.ok(service.getPendingRequests());
    }

    // Admin: Approve
    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        service.approveRequest(id);
        return ResponseEntity.ok(Map.of("message", "Membership approved"));
    }
    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<MembershipRequest>> getMyRequests(@RequestParam Long userId) {
        return ResponseEntity.ok(service.getMyRequests(userId)); // Ensure you expose this in Service Interface
    }

    // Admin: Reject
    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> reject(@PathVariable Long id) {
        service.rejectRequest(id);
        return ResponseEntity.ok(Map.of("message", "Membership rejected"));
    }
}