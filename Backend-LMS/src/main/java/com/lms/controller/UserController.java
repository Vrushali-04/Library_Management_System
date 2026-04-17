package com.lms.controller;

import com.lms.dto.UserProfileDTO;
import com.lms.model.User;
import com.lms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // ... existing imports

    @GetMapping("/{id}/profile")
    public ResponseEntity<UserProfileDTO> getUserProfile(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserProfileDTO dto = new UserProfileDTO();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole().name());
        dto.setPendingFine(user.getPendingFine());

        if (user.getPlan() != null) {
            dto.setPlanName(user.getPlan().getName());
            dto.setPlanEndDate(user.getPlanEndDate());
            // --- POPULATE NEW FIELD ---
            dto.setHasPremiumAccess(user.getPlan().isHasPremiumAccess());
        } else {
            dto.setPlanName("No Active Plan");
            dto.setHasPremiumAccess(false);
        }

        return ResponseEntity.ok(dto);
    }
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserProfileDTO req) {
        User user = userRepository.findById(id).orElseThrow();
        user.setName(req.getName());
        user.setPhone(req.getPhone());
        userRepository.save(user);
        return ResponseEntity.ok().build();
    }
}