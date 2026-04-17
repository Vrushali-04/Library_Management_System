package com.lms.service.impl;

import com.lms.model.MembershipPlan;
import com.lms.model.MembershipRequest;
import com.lms.model.Notification;
import com.lms.model.User;
import com.lms.repository.MembershipPlanRepository;
import com.lms.repository.MembershipRequestRepository;
import com.lms.repository.UserRepository;
import com.lms.service.MembershipRequestService;
import com.lms.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MembershipRequestServiceImpl implements MembershipRequestService {

    @Autowired private MembershipRequestRepository requestRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private MembershipPlanRepository planRepo;
    @Autowired private NotificationService notificationService;

    @Override
    public void createRequest(Long userId, Long planId) {
        // 1. Enforce Single Pending Request
        boolean hasPending = requestRepo.existsByUser_IdAndStatus(userId, MembershipRequest.RequestStatus.PENDING);
        if (hasPending) {
            throw new RuntimeException("You already have a pending membership request. Please wait for Admin approval.");
        }

        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        MembershipPlan plan = planRepo.findById(planId).orElseThrow(() -> new RuntimeException("Plan not found"));

        MembershipRequest.RequestType type = MembershipRequest.RequestType.NEW;
        if (user.getPlan() != null) {
            if (!user.getPlan().getId().equals(planId)) {
                type = MembershipRequest.RequestType.UPGRADE;
            } else {
                type = MembershipRequest.RequestType.RENEW;
            }
        }

        MembershipRequest req = MembershipRequest.builder()
                .user(user)
                .plan(plan)
                .status(MembershipRequest.RequestStatus.PENDING)
                .requestType(type)
                .build();

        requestRepo.save(req);

        // --- NEW TRIGGER: NOTIFY ADMINS ---
        notificationService.notifyAdmins(
                "Membership Request",
                user.getName() + " has requested the " + plan.getName() + " plan.",
                Notification.NotificationType.GENERAL,
                Notification.NotificationPriority.MEDIUM
        );
    }

    @Override
    public List<MembershipRequest> getMyRequests(Long userId) {
        return requestRepo.findByUser_Id(userId);
    }

    @Override
    public List<MembershipRequest> getPendingRequests() {
        return requestRepo.findByStatus(MembershipRequest.RequestStatus.PENDING);
    }

    @Override
    @Transactional
    public void approveRequest(Long requestId) {
        MembershipRequest req = requestRepo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (req.getStatus() != MembershipRequest.RequestStatus.PENDING) {
            throw new RuntimeException("Request is not pending");
        }

        User user = req.getUser();
        MembershipPlan plan = req.getPlan();

        user.setPlan(plan);
        user.setPlanStartDate(LocalDateTime.now());

        LocalDateTime expiryBase = LocalDateTime.now();
        if (user.getPlanEndDate() != null && user.getPlanEndDate().isAfter(LocalDateTime.now())) {
            expiryBase = user.getPlanEndDate();
        }
        user.setPlanEndDate(expiryBase.plusDays(plan.getDurationDays()));

        userRepo.save(user);

        req.setStatus(MembershipRequest.RequestStatus.APPROVED);
        requestRepo.save(req);

        // --- TRIGGER NOTIFICATION (APPROVED) ---
        notificationService.notifyUser(
                user.getId(),
                "Membership Active",
                "Welcome to the " + plan.getName() + " plan! Your access is valid until " + user.getPlanEndDate().toLocalDate(),
                Notification.NotificationType.GENERAL,
                Notification.NotificationPriority.HIGH
        );
    }

    @Override
    public void rejectRequest(Long requestId) {
        MembershipRequest req = requestRepo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        req.setStatus(MembershipRequest.RequestStatus.REJECTED);
        requestRepo.save(req);

        // --- TRIGGER NOTIFICATION (REJECTED) ---
        notificationService.notifyUser(
                req.getUser().getId(),
                "Membership Request Rejected",
                "Your request for the " + req.getPlan().getName() + " plan was declined.",
                Notification.NotificationType.GENERAL,
                Notification.NotificationPriority.MEDIUM
        );
    }
}