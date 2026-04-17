package com.lms.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BookRequest {
    private String title;
    private String author;
    private String isbn;
    private double price;
    private int totalCopies;
    private String genre;
    private String publisher;

    // --- NEW FIELD ---
    @JsonProperty("isPremium")
    private boolean isPremium;
}