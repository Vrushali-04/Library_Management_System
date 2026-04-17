package com.lms.controller;

import com.lms.dto.AuthResponse;
import com.lms.dto.LoginRequest;
import com.lms.dto.RegisterRequest;
import com.lms.model.RefreshToken;
import com.lms.model.User;
import com.lms.repository.UserRepository;
import com.lms.service.RefreshTokenService;
import com.lms.service.UserService;
import com.lms.util.JwtUtils;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @PostMapping(value = "/register", consumes = "multipart/form-data")
    public ResponseEntity<?> register(
            @Valid @RequestPart("data") RegisterRequest registerRequest,
            @RequestPart(value = "idProof", required = false) MultipartFile idProof
    ) {
        try {
            User newUser = userService.registerUser(
                    registerRequest.getName(),
                    registerRequest.getEmail(),
                    registerRequest.getPhone(),
                    registerRequest.getRole(),
                    idProof
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Registration successful! Please wait for Admin approval.",
                    "userId", newUser.getId(),
                    "status", newUser.getStatus()
            ));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest) {

        // 1. Check if Email Exists
        if (!userRepository.existsByEmail(loginRequest.getEmail())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "User does not exist. Please register first."));
        }

        // 2. Verify Password
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Incorrect password. Please try again."));
        }

        // 3. Load User
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 4. Check Status (Pending/Rejected)
        if (user.getRole() != User.Role.ADMIN && user.getStatus() != User.Status.APPROVED) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Account is " + user.getStatus() + ". Please wait for Admin approval."));
        }

        // 5. Generate Tokens
        String accessToken = jwtUtils.generateAccessToken(user.getEmail());
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);

        AuthResponse resp = new AuthResponse(
                accessToken,
                refreshToken.getToken(),
                "Bearer",
                user.getRole().name(),
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.isFirstLogin()
        );

        return ResponseEntity.ok(resp);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refreshToken");
        if (refreshToken == null) return ResponseEntity.badRequest().body(Map.of("error", "refreshToken required"));
        refreshTokenService.findByToken(refreshToken).ifPresent(rt -> refreshTokenService.deleteByUserId(rt.getUser().getId()));
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(@RequestBody Map<String, String> request) {
        String requestRefreshToken = request.get("refreshToken");
        if (requestRefreshToken == null) return ResponseEntity.badRequest().body(Map.of("error", "refreshToken is required"));

        return refreshTokenService.findByToken(requestRefreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    String newAccessToken = jwtUtils.generateAccessToken(user.getEmail());
                    return ResponseEntity.ok(Map.of("accessToken", newAccessToken));
                }).orElseGet(() -> ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Invalid refresh token")));
    }
}
