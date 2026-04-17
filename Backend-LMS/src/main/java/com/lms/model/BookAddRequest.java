package com.lms.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "book_add_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookAddRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long requestId;

    private String title;
    private String author;
    private double price;
    private String genre;
    private String publisher;

    private Long studentId;
    private String studentName;

    @Enumerated(EnumType.STRING)
    private Status status;

    // --- FIX IS HERE: Add @Builder.Default ---
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Status {
        PENDING, APPROVED, REJECTED
    }
}