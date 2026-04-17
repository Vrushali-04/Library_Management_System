package com.lms.service;

import java.util.List;
import com.lms.dto.ReturnRequest;
import com.lms.model.Issue;

public interface IssueService {
    Issue issueBook(Integer bookId, Long memberId, Integer days);
    Issue returnBook(ReturnRequest request);
    List<Issue> getHistoryForMember(Long memberId);
    Issue getById(Long id);
    void collectFine(Long studentId);

    // [REQUIRED] Global Lists
    List<Issue> getAllActiveIssues();
    List<Issue> getAllOverdueIssues();
    List<Issue> getAllReturnedIssues();
}