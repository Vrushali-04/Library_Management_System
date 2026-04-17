package com.lms;


import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

import com.lms.dto.BookRequest;
import com.lms.dto.BookResponse;
import com.lms.model.Book;
import com.lms.model.Issue;
import com.lms.repository.BookRepository;
import com.lms.repository.IssueRepository;
import com.lms.service.IssueService;

import java.time.LocalDate;
import java.util.Optional;
import java.util.List;

import com.lms.service.impl.BookServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;

public class BookServiceImplTest {

    @Mock
    private BookRepository bookRepo;

    @Mock
    private IssueRepository issueRepo;

    @Mock
    private IssueService issueService;

    @InjectMocks
    private BookServiceImpl bookService;

    private AutoCloseable mocks;

    @BeforeEach
    void setup() {
        mocks = MockitoAnnotations.openMocks(this);
    }

    @AfterEach
    void teardown() throws Exception {
        if (mocks != null) mocks.close();
    }

    @Test
    void testAddBook() {
        // Use no-arg constructor and setters because the multi-arg constructor doesn't exist on BookRequest
        BookRequest req = new BookRequest();
        req.setTitle("Java");
        req.setAuthor("James");
        req.setPrice(500.0);
        req.setGenre("Programming");
        req.setPublisher("Sun");
        req.setTotalCopies(3);
        req.setPremium(false);

        when(bookRepo.save(any(Book.class))).thenReturn(new Book());

        bookService.addBook(req);

        verify(bookRepo, times(1)).save(any(Book.class));
    }

    @Test
    void testGetBookById() {
        Book book = new Book();
        book.setBookId(1);
        book.setTitle("Java");

        when(bookRepo.findById(1)).thenReturn(Optional.of(book));

        BookResponse res = bookService.getById(1);

        assertEquals("Java", res.getTitle());
    }

    @Test
    void testUpdateAvailability_Returned() {

        Book book = new Book();
        book.setBookId(1);
        book.setAvailability("ISSUED");

        Issue issue = Issue.builder()
                .id(10L)
                .book(book)
                .issueDate(LocalDate.now().minusDays(20))
                .dueDate(LocalDate.now().minusDays(5))
                .active(true)
                .build();

        when(bookRepo.findById(1)).thenReturn(Optional.of(book));
        when(issueRepo.findByBook_BookIdAndActiveTrue(1)).thenReturn(List.of(issue));

        // RETURN
        bookService.updateAvailability(1, "RETURNED");

        verify(issueService, times(1)).returnBook(any());
    }

}
