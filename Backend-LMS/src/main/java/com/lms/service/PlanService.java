package com.lms.service;

import java.util.List;
import com.lms.model.MembershipPlan;

public interface PlanService {
    MembershipPlan create(MembershipPlan p);
    MembershipPlan get(Long id);
    List<MembershipPlan> getAll();
}
