package com.lms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.lms.model.MembershipPlan;

public interface MembershipPlanRepository extends JpaRepository<MembershipPlan, Long> {

}
