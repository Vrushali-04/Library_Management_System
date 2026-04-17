package com.lms.dto;

import java.time.LocalDate;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReturnRequest {
    private Long issueId;
    private LocalDate returnDate; // optional

    // --- NEW: Payment Decision ---
    private boolean payFineNow; // true = collected at counter, false = add to student profile debt
}