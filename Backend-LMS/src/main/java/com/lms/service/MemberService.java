package com.lms.service;

import java.util.List;
import com.lms.model.Member;

public interface MemberService {
    Member create(Member m);
    Member update(Long id, Member m);
    void delete(Long id);
    Member get(Long id);
    List<Member> listAll();
}
