package com.lms.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "books")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer bookId;

    private String title;
    private String author;
    private String isbn;
    private double price;
    private String genre;
    private String publisher;
    private String availability;

    // --- NEW FIELD ---
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean isPremium; // true = Gold Plan required

    @Column(nullable = false, columnDefinition = "int default 1")
    private int totalCopies;

    @Column(nullable = false, columnDefinition = "int default 0")
    private int issuedCopies;

    @Transient
    public int getAvailableCopies() {
        return Math.max(0, totalCopies - issuedCopies);
    }
}