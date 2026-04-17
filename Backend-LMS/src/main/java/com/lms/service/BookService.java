package com.lms.service;

import java.util.List;

import com.lms.dto.BookRequest;
import com.lms.dto.BookResponse;
import com.lms.model.BookAddRequest;



public interface BookService {

    // Create
    void addBook(BookRequest bookRequest);

    // Update book details
    void updateBook(int bookId, BookRequest bookRequest);

    // Delete
    void deleteBook(int bookId);

    void cancelRequest(Long requestId);

    void requestMissingBook(BookRequest request, Long studentId); // New

    // Querying
    BookResponse getById(int bookId);

    // Search & filter (title, genre, author, availability)
    List<BookResponse> getAll(String title, String genre, String author, String availability);

    // Get by author only (optional)
    List<BookResponse> getByAuthor(String author);

    // Update availability only (ISSUED / AVAILABLE)
    void updateAvailability(int bookId, String status);
    
    void requestNewBook(BookRequest request, Long studentId);
    List<BookAddRequest> getPendingRequests();
    void approveRequest(Long requestId);
    void rejectRequest(Long requestId);

    List<BookAddRequest> getStudentRequests(Long studentId);

}
