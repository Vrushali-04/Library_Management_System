package com.lms;

import com.lms.exception.InfyAcademyException;
import com.lms.service.PasswordValidator;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

public class PasswordValidatorTest {
    PasswordValidator passwordValidator = new PasswordValidator();
    @Test
    public void validatePasswordValidPassword() throws InfyAcademyException {
        String password = "Pass1234";

        boolean result = passwordValidator.validatePassword(password);
        System.out.println("Valid Password Test: " + result); // should print true

        Assertions.assertEquals(true,result);
    }
}
