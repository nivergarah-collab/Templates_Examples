/**
 * emailService.js — Servicio de envio de correos (Nodemailer)
 *
 * Proposito:
 *   Envia correos electronicos utilizando Nodemailer. Por defecto configurado
 *   para Gmail, pero puede adaptarse a cualquier servicio SMTP.
 *
 * Uso esperado:
 *   - Los controladores o servicios importan y llaman a los metodos publicos.
 *   - Ej: await emailService.sendPasswordResetEmail(email, token);
 *
 * Metodos disponibles:
 *   - sendPasswordResetEmail(to, token) -> envia email con link de reset
 *
 * Personalizacion:
 *   - Agrega metodos para otros tipos de correo (bienvenida, confirmacion, etc.).
 *   - Cambia el servicio SMTP en las variables de entorno.
 */

import nodemailer from "nodemailer";
import { env } from "../config/env.config.js";

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: env.emailService,
      auth: {
        user: env.emailUser,
        pass: env.emailPass,
      },
    });
  }

  async sendPasswordResetEmail(to, token) {
    const resetUrl = `${env.appUrl}/reset-password/${token}`;

    const html = `
      <h1>Recuperacion de contrasena</h1>
      <p>Has solicitado restablecer tu contrasena.</p>
      <p>Haz click en el siguiente enlace (valido por 1 hora):</p>
      <a href="${resetUrl}">Restablecer contrasena</a>
      <p>Si no solicitaste esto, ignora este mensaje.</p>
    `;

    await this.transporter.sendMail({
      from: env.emailUser,
      to,
      subject: "Recuperacion de contrasena",
      html,
    });
  }
}

export const emailService = new EmailService();
