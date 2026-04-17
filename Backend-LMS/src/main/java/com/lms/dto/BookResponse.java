package com.lms.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BookResponse {
    private Integer bookId;
    private String title;
    private String author;
    private double price;
    private String isbn;
    private String genre;
    private String publisher;
    private String availability;

    @JsonProperty("isPremium")
    private boolean isPremium;

    private int totalCopies;
    private int issuedCopies;
    private int availableCopies;
}