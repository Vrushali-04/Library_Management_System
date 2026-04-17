package com.lms.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "membership_plans")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MembershipPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name; // e.g. "Silver", "Gold"
    private double price;
    private int durationDays;

    private boolean hasPremiumAccess;

    // --- NEW FIELD: MAX LIMIT ---
    private int maxBooksAllowed; // e.g. 2 or 5
}