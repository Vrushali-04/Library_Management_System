package com.lms.controller;

import com.lms.model.User;
import com.lms.repository.UserRepository;
import com.lms.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    public AdminController(UserRepository userRepository, EmailService emailService, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/users/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<User>> getPendingUsers() {
        return ResponseEntity.ok(userRepository.findAllByStatus(User.Status.PENDING));
    }

    @PostMapping("/users/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approveUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 1. Generate Temp Password
        String tempPassword = UUID.randomUUID().toString().substring(0, 8);

        // 2. Update User
        user.setPassword(passwordEncoder.encode(tempPassword));
        user.setStatus(User.Status.APPROVED);
        user.setFirstLogin(true); // Force password change
        userRepository.save(user);

        System.out.println("Email sent to " + user.getEmail() + " with temp password: " + tempPassword);
        // 3. Send Email
        emailService.sendCredentialsEmail(user.getEmail(), user.getEmail(), tempPassword);
        return ResponseEntity.ok(Map.of("message", "User approved & email sent"));
    }

    @PostMapping("/users/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> rejectUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setStatus(User.Status.REJECTED);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "User rejected"));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }
}