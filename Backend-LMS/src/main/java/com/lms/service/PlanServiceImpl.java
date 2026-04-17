package com.lms.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.lms.model.MembershipPlan;
import com.lms.repository.MembershipPlanRepository;

@Service
public class PlanServiceImpl implements PlanService {

    @Autowired
    private MembershipPlanRepository planRepo;

    @Override
    public MembershipPlan create(MembershipPlan p) {
        return planRepo.save(p);
    }

    @Override
    public MembershipPlan get(Long id) {
        return planRepo.findById(id).orElseThrow(() -> new RuntimeException("Plan not found: " + id));
    }

    @Override
    public List<MembershipPlan> getAll() {
        return planRepo.findAll();
    }
}
