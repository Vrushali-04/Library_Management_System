package com.lms.service.impl;



import com.lms.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    public void sendCredentialsEmail(String to, String username, String password) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom("rohitmhetre220305@gmail.com");
            msg.setTo(to);
            msg.setSubject("LMS Account Approved");
            msg.setText(
                    "Welcome to the Library Management System!\n\n" +
                            "Your account has been approved by the Admin.\n\n" +
                            "Username: " + username + "\n" +
                            "Temporary Password: " + password + "\n\n" +
                            "Please log in and change your password immediately."
            );

            mailSender.send(msg);
            System.out.println("✅ Email sent successfully to " + to);

        } catch (Exception e) {
            System.err.println("❌ Failed to send email: " + e.getMessage());
            e.printStackTrace();
        }
    }
}