package com.lms.service.impl;

import java.util.List;

import com.lms.service.MemberService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.lms.model.Member;
import com.lms.repository.MemberRepository;

@Service
public class MemberServiceImpl implements MemberService {

    @Autowired
    private MemberRepository memberRepo;

    @Override
    public Member create(Member m) {
        return memberRepo.save(m);
    }

    @Override
    public Member update(Long id, Member m) {
        Member existing = memberRepo.findById(id).orElseThrow(() -> new RuntimeException("Member not found: "+id));
        existing.setName(m.getName());
        existing.setPhone(m.getPhone());
        existing.setPlan(m.getPlan());
        existing.setStartDate(m.getStartDate());
        existing.setEndDate(m.getEndDate());
        return memberRepo.save(existing);
    }

    @Override
    public void delete(Long id) {
        memberRepo.deleteById(id);
    }

    @Override
    public Member get(Long id) {
        return memberRepo.findById(id).orElseThrow(() -> new RuntimeException("Member not found: "+id));
    }

    @Override
    public List<Member> listAll() {
        return memberRepo.findAll();
    }
}
