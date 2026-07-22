/*
  EmailService.java
  ---
  Servicio de envio de correos electronicos usando JavaMailSender
  de Spring Boot. Por ahora implementa el envio de emails de
  restablecimiento de contrasena.
  Equivalente a la configuracion de nodemailer en Express.
*/

package com.template.project.service;

import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String to, String token) {
        String resetLink = "http://localhost:5173/reset-password?token=" + token;

        String htmlContent = """
                <!DOCTYPE html>
                <html>
                <head><meta charset="UTF-8"></head>
                <body style="font-family: Arial, sans-serif;">
                    <h2>Restablecimiento de contrasena</h2>
                    <p>Has solicitado restablecer tu contrasena.</p>
                    <p>Haz clic en el siguiente enlace para continuar:</p>
                    <a href="%s"
                       style="display: inline-block; padding: 12px 24px;
                              background-color: #007bff; color: #fff;
                              text-decoration: none; border-radius: 4px;">
                        Restablecer contrasena
                    </a>
                    <p style="margin-top: 20px; color: #666;">
                        Si no solicitaste este cambio, ignora este correo.
                    </p>
                </body>
                </html>
                """.formatted(resetLink);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject("Restablecimiento de contrasena");
            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Error al enviar el correo: " + e.getMessage(), e);
        }
    }
}
