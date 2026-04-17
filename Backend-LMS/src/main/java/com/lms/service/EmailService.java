package com.lms.service;



public interface EmailService {
    void sendCredentialsEmail(String to, String username, String password);
}