package com.lms.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.lms.model.MembershipPlan;
import com.lms.service.PlanService;

@RestController
@RequestMapping("/api/plans")
public class MembershipController {

    @Autowired
    private PlanService planService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> addPlan(@RequestBody MembershipPlan plan) {
        planService.create(plan);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping
    public ResponseEntity<List<MembershipPlan>> getPlans(){
        return ResponseEntity.ok(planService.getAll());
    }
}
