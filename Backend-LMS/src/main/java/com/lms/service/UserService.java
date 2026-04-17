package com.lms.service;

import com.lms.model.Notification; // Import
import com.lms.model.User;
import com.lms.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Arrays;
import java.util.List;

@Service
public class UserService {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    // --- 1. INJECT NOTIFICATION SERVICE ---
    @Autowired private NotificationService notificationService;

    @Value("${app.uploads.root}")
    private String uploadsRoot;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    private final List<String> allowedMimeTypes = Arrays.asList("image/png", "image/jpeg", "application/pdf");
    private final long maxFileSizeBytes = 2 * 1024 * 1024; // 2 MB

    @PostConstruct
    public void seedAdmin() {
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            User admin = User.builder()
                    .name("System Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(User.Role.ADMIN)
                    .status(User.Status.APPROVED)
                    .firstLogin(false)
                    .build();
            userRepository.save(admin);
            System.out.println("✅ Default Admin Created: " + adminEmail + " / " + adminPassword);
        }
    }

    public User registerUser(String name, String email, String phone,
                             User.Role role, MultipartFile idProof) throws IOException {

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email/Username already taken");
        }

        if (role == User.Role.ADMIN) {
            throw new RuntimeException("Cannot register as ADMIN.");
        }

        String idPath = null;
        if (role != User.Role.ADMIN && idProof != null && !idProof.isEmpty()) {
            validateFile(idProof);
            Path rootLocation = Paths.get(uploadsRoot);
            if (!Files.exists(rootLocation)) {
                Files.createDirectories(rootLocation);
            }
            String filename = System.currentTimeMillis() + "_" + Paths.get(idProof.getOriginalFilename()).getFileName().toString();
            Path target = rootLocation.resolve(filename);
            Files.copy(idProof.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            idPath = target.toString();
        } else if ((role == User.Role.LIBRARIAN || role == User.Role.STUDENT)) {
            // Uncomment if ID proof is mandatory, else leave commented if optional during dev
            // throw new RuntimeException("ID Proof is required for this role.");
        }

        User user = User.builder()
                .name(name)
                .email(email)
                .phone(phone)
                .role(role)
                .password(passwordEncoder.encode("PENDING_APPROVAL_TEMP_PASSWORD"))
                .status(User.Status.PENDING)
                .firstLogin(true)
                .idProofPath(idPath)
                .build();

        User savedUser = userRepository.save(user);

        // --- 2. TRIGGER NOTIFICATION ---
        try {
            notificationService.notifyAdmins(
                    "New Registration Pending",
                    "A new " + role + " named " + name + " (" + email + ") has registered and requires approval.",
                    Notification.NotificationType.GENERAL,
                    Notification.NotificationPriority.MEDIUM
            );
        } catch (Exception e) {
            System.err.println("Failed to send admin notification: " + e.getMessage());
        }

        return savedUser;
    }

    private void validateFile(MultipartFile file) {
        if (file.getSize() > maxFileSizeBytes) {
            throw new RuntimeException("File too large. Max allowed size is 2 MB.");
        }
        if (!allowedMimeTypes.contains(file.getContentType())) {
            throw new RuntimeException("Unsupported file type. Allowed: PNG, JPEG, PDF.");
        }
    }
}