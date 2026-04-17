package com.lms.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.lms.model.BookAddRequest;
import com.lms.model.BookAddRequest.Status;

public interface BookAddRequestRepository extends JpaRepository<BookAddRequest, Long> {
    long countByStudentIdAndStatus(Long studentId, Status status);
}