package com.lms.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserProfileDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String role;
    private Double pendingFine;

    // Plan Details
    private String planName;
    private LocalDateTime planEndDate;

    // --- NEW FIELD ---
    private boolean hasPremiumAccess;
}