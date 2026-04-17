package com.lms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.lms.dto.BookRequest;
import com.lms.dto.BookResponse;
import com.lms.service.BookService;

@RestController
@RequestMapping("/api/books")
public class BookController {

    @Autowired
    private BookService bookService;

    // --------------------- ADD BOOK ---------------------
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<Void> addBook(@RequestBody BookRequest bookRequest) {
        bookService.addBook(bookRequest);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // --------------------- UPDATE BOOK ---------------------
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<Void> updateBook(
            @PathVariable int id,
            @RequestBody BookRequest bookRequest) {

        bookService.updateBook(id, bookRequest);
        return ResponseEntity.status(HttpStatus.ACCEPTED).build();
    }

    // --------------------- DELETE BOOK ---------------------
    // ⭐ FIX: Added 'LIBRARIAN' to PreAuthorize ⭐
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<Void> deleteBook(@PathVariable int id) {
        bookService.deleteBook(id);
        return ResponseEntity.ok().build();
    }

    // --------------------- GET BY ID ---------------------
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN','STUDENT')")
    public ResponseEntity<BookResponse> getById(@PathVariable int id) {
        BookResponse response = bookService.getById(id);
        return ResponseEntity.ok(response);
    }

    // --------------------- GET ALL + FILTER ---------------------
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN','STUDENT')")
    public ResponseEntity<List<BookResponse>> getAll(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String availability) {

        List<BookResponse> books = bookService.getAll(title, genre, author, availability);
        return ResponseEntity.ok(books);
    }

    // --------------------- GET BY AUTHOR ---------------------
    @GetMapping("/author/{author}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN','STUDENT')")
    public ResponseEntity<List<BookResponse>> getByAuthor(@PathVariable String author) {
        List<BookResponse> books = bookService.getByAuthor(author);
        return ResponseEntity.ok(books);
    }

    // --------------------- UPDATE AVAILABILITY ---------------------
    @PatchMapping("/{id}/availability")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN','STUDENT')")
    public ResponseEntity<Void> updateAvailability(
            @PathVariable int id,
            @RequestParam String status) {

        status = status.toUpperCase();

        if (status.equals("ISSUED") ||
                status.equals("LOST") ||
                status.equals("DAMAGED") ||
                status.equals("AVAILABLE")) {

            if (!isAdminOrLibrarian()) {
                throw new AccessDeniedException("Only admin or librarian can set ISSUED / LOST / DAMAGED / AVAILABLE");
            }
        }

        bookService.updateAvailability(id, status);
        return ResponseEntity.ok().build();
    }

    // --------------------- HELPER METHOD ---------------------
    private boolean isAdminOrLibrarian() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        return auth.getAuthorities().stream()
                .anyMatch(a ->
                        a.getAuthority().equals("ROLE_ADMIN") ||
                                a.getAuthority().equals("ROLE_LIBRARIAN")
                );
    }
}