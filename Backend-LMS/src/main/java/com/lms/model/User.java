package com.lms.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    // --- NEW: MEMBERSHIP DATA ---
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "plan_id")
    private MembershipPlan plan;

    private LocalDateTime planStartDate;
    private LocalDateTime planEndDate;

    // --- NEW FIELD: Total Pending Fine ---
    @Column(columnDefinition = "double default 0.0")
    private Double pendingFine = 0.0;

    @Column(name = "first_login")
    @Builder.Default
    private boolean firstLogin = true;

    @Column(name = "id_proof_path")
    private String idProofPath;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;



    public enum Role { ADMIN, LIBRARIAN, STUDENT }
    public enum Status { PENDING, APPROVED, REJECTED }
}