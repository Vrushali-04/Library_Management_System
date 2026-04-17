package com.lms.repository;

import com.lms.model.Issue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {

    // Student: My History
    List<Issue> findByStudent_Id(Long studentId);

    // Helper
    List<Issue> findByBook_BookIdAndActiveTrue(Integer bookId);

    // [REQUIRED] Global Lists for Librarian
    List<Issue> findByActiveTrue(); // All Active Loans
    List<Issue> findByActiveFalse(); // All Returned History

    // All Overdue Loans
    List<Issue> findByActiveTrueAndDueDateBefore(LocalDate date);

    // Limits
    @Query("SELECT COUNT(i) FROM Issue i WHERE i.student.id = :studentId AND i.active = true")
    long countActiveLoansByStudent(Long studentId);

    @Query("SELECT COUNT(i) FROM Issue i WHERE i.student.id = :studentId AND MONTH(i.issueDate) = :month AND YEAR(i.issueDate) = :year")
    long countMonthlyLoansByStudent(Long studentId, int month, int year);
}