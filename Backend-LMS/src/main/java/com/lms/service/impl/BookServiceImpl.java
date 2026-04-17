package com.lms.service.impl;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lms.dto.BookRequest;
import com.lms.dto.BookResponse;
import com.lms.model.Book;
import com.lms.model.BookAddRequest;
import com.lms.model.BookAddRequest.Status;
import com.lms.model.Notification;
import com.lms.model.User;
import com.lms.repository.BookAddRequestRepository;
import com.lms.repository.BookRepository;
import com.lms.repository.IssueRepository;
import com.lms.repository.UserRepository;
import com.lms.service.BookService;
import com.lms.service.IssueService;
import com.lms.service.NotificationService;

@Service
public class BookServiceImpl implements BookService {

    @Autowired private BookRepository bookRepo;
    @Autowired private BookAddRequestRepository requestRepo;
    @Autowired private ModelMapper mapper;
    @Autowired private UserRepository userRepo;
    @Autowired private IssueRepository issueRepo;
    @Autowired private IssueService issueService;
    @Autowired private NotificationService notificationService;

    @Override
    public void addBook(BookRequest request) {
        Book book = mapper.map(request, Book.class);
        if (book.getIsbn() == null || book.getIsbn().isEmpty()) {
            book.setIsbn("ISBN-" + UUID.randomUUID().toString().substring(0, 13));
        }
        int copies = request.getTotalCopies() > 0 ? request.getTotalCopies() : 1;
        double price = request.getPrice() > 0 ? request.getPrice() : 100.0;

        book.setTotalCopies(copies);
        book.setIssuedCopies(0);
        book.setPrice(price);
        book.setPremium(request.isPremium());
        book.setAvailability("AVAILABLE");
        bookRepo.save(book);
    }

    @Override
    public void updateBook(int bookId, BookRequest request) {
        Book book = bookRepo.findById(bookId).orElseThrow(() -> new RuntimeException("Book not found"));
        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setGenre(request.getGenre());
        book.setPublisher(request.getPublisher());
        book.setPremium(request.isPremium());

        if (request.getPrice() > 0) book.setPrice(request.getPrice());
        if (request.getTotalCopies() > 0) {
            book.setTotalCopies(request.getTotalCopies());
            if (book.getAvailableCopies() > 0) book.setAvailability("AVAILABLE");
            else book.setAvailability("OUT_OF_STOCK");
        }
        bookRepo.save(book);
    }

    @Override
    public void deleteBook(int bookId) {
        if (!bookRepo.existsById(bookId)) throw new RuntimeException("Book not found");
        bookRepo.deleteById(bookId);
    }

    @Override
    public BookResponse getById(int bookId) {
        Book book = bookRepo.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found with ID: " + bookId));

        BookResponse resp = mapper.map(book, BookResponse.class);
        resp.setTotalCopies(book.getTotalCopies());
        resp.setIssuedCopies(book.getIssuedCopies());
        resp.setAvailableCopies(book.getAvailableCopies());
        resp.setPremium(book.isPremium());
        return resp;
    }

    @Override
    public List<BookResponse> getAll(String title, String genre, String author, String availability) {
        List<Book> books = bookRepo.findAll();

        if (title != null && !title.isEmpty()) {
            books = books.stream().filter(b -> b.getTitle().toLowerCase().contains(title.toLowerCase())).toList();
        }

        return books.stream()
                .map(book -> {
                    BookResponse resp = mapper.map(book, BookResponse.class);
                    resp.setTotalCopies(book.getTotalCopies());
                    resp.setIssuedCopies(book.getIssuedCopies());
                    resp.setAvailableCopies(book.getAvailableCopies());
                    resp.setPremium(book.isPremium());
                    return resp;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<BookResponse> getByAuthor(String author) {
        return bookRepo.findByAuthor(author).stream().map(book -> {
            BookResponse resp = mapper.map(book, BookResponse.class);
            resp.setAvailableCopies(book.getAvailableCopies());
            resp.setPremium(book.isPremium());
            return resp;
        }).toList();
    }

    @Override
    public void updateAvailability(int bookId, String status) {
        Book book = bookRepo.findById(bookId).orElseThrow();
        if ("LOST".equalsIgnoreCase(status) || "DAMAGED".equalsIgnoreCase(status)) {
            book.setAvailability(status.toUpperCase());
            bookRepo.save(book);
        }
    }

    // --- UPDATED REQUEST LOGIC ---
    @Override
    public void requestNewBook(BookRequest request, Long studentId) {
        LocalDate now = LocalDate.now();
        User student = userRepo.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        boolean hasPlan = student.getPlan() != null;

        // --- 1. MONTHLY LIMIT CHECK ---
        int monthlyLimit = 2;
        if (hasPlan && student.getPlan().getMaxBooksAllowed() > 0) {
            monthlyLimit = student.getPlan().getMaxBooksAllowed();
        }

        long monthlyLoans = issueRepo.countMonthlyLoansByStudent(studentId, now.getMonthValue(), now.getYear());
        if (monthlyLoans >= monthlyLimit) {
            throw new RuntimeException("Monthly limit reached. Cannot request more books.");
        }

        // --- 2. ACTIVE + PENDING LIMIT CHECK ---
        // Strict Active Limit: 3 for Members, 2 for Non-Members
        int maxActive = hasPlan ? 3 : 2;

        long activeLoans = issueRepo.countActiveLoansByStudent(studentId);
        long pendingRequests = requestRepo.countByStudentIdAndStatus(studentId, Status.PENDING);

        if ((activeLoans + pendingRequests) >= maxActive) {
            throw new RuntimeException("Limit Reached: You have " + activeLoans + " active + " + pendingRequests + " pending requests. Max allowed: " + maxActive);
        }

        // --- 3. SAVE REQUEST ---
        BookAddRequest req = BookAddRequest.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .price(request.getPrice())
                .genre(request.getGenre())
                .publisher(request.getPublisher())
                .studentId(studentId)
                .studentName(student.getName())
                .status(Status.PENDING)
                .build();
        requestRepo.save(req);

        // --- 4. DIFFERENTIATE NOTIFICATION ---
        boolean bookExists = bookRepo.findAll().stream()
                .anyMatch(b -> b.getTitle().equalsIgnoreCase(request.getTitle()));

        String notifTitle = bookExists ? "Issue Request" : "New Purchase Request";
        String notifBody = bookExists
                ? "Student " + student.getName() + " requested to borrow: " + request.getTitle()
                : "Student " + student.getName() + " suggests acquiring: " + request.getTitle();

        Notification.NotificationType type = bookExists
                ? Notification.NotificationType.ISSUE_REQUEST
                : Notification.NotificationType.STUDENT_REQUEST;

        notificationService.notifyAdmins(notifTitle, notifBody, type, Notification.NotificationPriority.MEDIUM);
    }

    @Override
    public void requestMissingBook(BookRequest request, Long studentId) {
        User student = userRepo.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        BookAddRequest req = BookAddRequest.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .price(request.getPrice())
                .genre(request.getGenre())
                .publisher(request.getPublisher())
                .studentId(studentId)
                .studentName(student.getName())
                .status(Status.PENDING)
                .build();
        requestRepo.save(req);

        // --- TRIGGER NOTIFICATION ---
        notificationService.notifyAdmins(
                "New Book Request",
                "Student " + student.getName() + " requested new book: " + request.getTitle(),
                Notification.NotificationType.STUDENT_REQUEST,
                Notification.NotificationPriority.HIGH
        );
    }

    @Override
    public void cancelRequest(Long requestId) {
        BookAddRequest req = requestRepo.findById(requestId).orElseThrow();
        if (req.getStatus() != Status.PENDING) throw new RuntimeException("Cannot cancel processed request");
        requestRepo.delete(req);
    }

    @Override
    public List<BookAddRequest> getPendingRequests() { return requestRepo.findAll().stream().filter(req -> req.getStatus() == Status.PENDING).toList(); }

    @Override
    public List<BookAddRequest> getStudentRequests(Long studentId) { return requestRepo.findAll().stream().filter(req -> req.getStudentId().equals(studentId)).toList(); }

    @Override
    @Transactional
    public void approveRequest(Long requestId) {
        BookAddRequest req = requestRepo.findById(requestId).orElseThrow(() -> new RuntimeException("Request not found"));
        Book book = bookRepo.findAll().stream().filter(b -> b.getTitle().equalsIgnoreCase(req.getTitle())).findFirst().orElse(null);

        if (book == null) {
            book = new Book();
            book.setTitle(req.getTitle());
            book.setAuthor(req.getAuthor());
            book.setPrice(req.getPrice() > 0 ? req.getPrice() : 100.0);
            book.setGenre(req.getGenre());
            book.setPublisher(req.getPublisher());
            book.setIsbn("ISBN-" + UUID.randomUUID().toString().substring(0, 8));
            book.setTotalCopies(1);
            book.setIssuedCopies(0);
            book.setAvailability("AVAILABLE");
            book.setPremium(false);
        } else {
            book.setTotalCopies(book.getTotalCopies() + 1);
            book.setAvailability("AVAILABLE");
        }
        bookRepo.save(book);

        req.setStatus(Status.APPROVED);
        requestRepo.save(req);

        try {
            issueService.issueBook(book.getBookId(), req.getStudentId(), 7);
            notificationService.notifyUser(req.getStudentId(), "Request Approved", "Your request for '" + req.getTitle() + "' approved.", Notification.NotificationType.STUDENT_REQUEST, Notification.NotificationPriority.HIGH);
        } catch (Exception e) {
            throw new RuntimeException(e.getMessage());
        }
    }

    @Override
    public void rejectRequest(Long requestId) {
        BookAddRequest req = requestRepo.findById(requestId).orElseThrow();
        req.setStatus(Status.REJECTED);
        requestRepo.save(req);
        notificationService.notifyUser(req.getStudentId(), "Request Rejected", "Your request for '" + req.getTitle() + "' was rejected.", Notification.NotificationType.STUDENT_REQUEST, Notification.NotificationPriority.MEDIUM);
    }
}