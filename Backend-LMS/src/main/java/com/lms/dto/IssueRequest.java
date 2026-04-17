package com.lms.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IssueRequest {
    private Long bookId;
    private Long memberId;
    private Integer days; // optional override for due date, else default
}
