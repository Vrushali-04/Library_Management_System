package com.lms.service;

import com.lms.model.MembershipRequest;
import java.util.List;

public interface MembershipRequestService {

    // Student creates a request
    void createRequest(Long userId, Long planId);

    // Admin views pending requests
    List<MembershipRequest> getPendingRequests();

    // Admin actions
    void approveRequest(Long requestId);
    void rejectRequest(Long requestId);
    List<MembershipRequest> getMyRequests(Long userId);
}