package com.lms.controller;


import com.lms.dto.ChangePasswordRequest;
import com.lms.model.User;
import com.lms.repository.UserRepository;
import com.lms.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
// FIXED: Added "/api" prefix to match the frontend call
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class PasswordController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody ChangePasswordRequest req,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        String emailToSearch;

        if (userDetails != null) {
            emailToSearch = userDetails.getUsername();
        } else {
            emailToSearch = req.getEmail();
        }

        if (emailToSearch == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }

        User user = userRepository.findByEmail(emailToSearch)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Allow update if: First Login OR Authenticated with "IGNORE_ME" flag
        boolean skipOldPasswordCheck = user.isFirstLogin() ||
                (userDetails != null && "IGNORE_ME".equals(req.getOldPassword()));

        if (!skipOldPasswordCheck) {
            if (req.getOldPassword() == null || !passwordEncoder.matches(req.getOldPassword(), user.getPassword())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Incorrect old password"));
            }
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        user.setFirstLogin(false);

        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }
}