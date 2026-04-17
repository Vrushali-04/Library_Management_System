package com.lms.repository;

import com.lms.model.MembershipRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MembershipRequestRepository extends JpaRepository<MembershipRequest, Long> {
    List<MembershipRequest> findByStatus(MembershipRequest.RequestStatus status);

    // --- NEW METHODS ---
    boolean existsByUser_IdAndStatus(Long userId, MembershipRequest.RequestStatus status);
    List<MembershipRequest> findByUser_Id(Long userId);
}