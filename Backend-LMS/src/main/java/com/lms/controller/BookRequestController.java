package com.lms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.lms.dto.BookRequest;
import com.lms.model.BookAddRequest;
import com.lms.service.BookService;
import java.util.List;

@RestController
@RequestMapping("/api/book-requests")
public class BookRequestController {

    @Autowired
    private BookService bookService;

    // 1. Existing: Request Existing Book (Checks Limits)
    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public void requestNewBook(@RequestBody BookRequest request,
                               @RequestParam Long studentId) {
        bookService.requestNewBook(request, studentId);
    }

    // 2. [NEW] Request Missing Book (No Limits)
    @PostMapping("/missing")
    @PreAuthorize("hasRole('STUDENT')")
    public void requestMissingBook(@RequestBody BookRequest request,
                                   @RequestParam Long studentId) {
        bookService.requestMissingBook(request, studentId);
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public List<BookAddRequest> getPending() {
        return bookService.getPendingRequests();
    }

    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('STUDENT')")
    public List<BookAddRequest> getMyRequests(@RequestParam Long studentId) {
        return bookService.getStudentRequests(studentId);
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public void approve(@PathVariable Long id) {
        bookService.approveRequest(id);
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public void reject(@PathVariable Long id) {
        bookService.rejectRequest(id);
    }

    @DeleteMapping("/{requestId}")
    @PreAuthorize("hasRole('STUDENT')")
    public void cancelRequest(@PathVariable Long requestId) {
        bookService.cancelRequest(requestId);
    }
}