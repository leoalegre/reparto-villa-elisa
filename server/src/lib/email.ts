/**
 * Envío de emails vía SMTP (ej. Gmail).
 * Para recuperación de contraseña y otros correos del sistema.
 */

import nodemailer from "nodemailer";
import { logger } from "./logger.js";

const transporter =
  process.env.SMTP_HOST && process.env.SMTP_USER
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === "1",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS ?? "",
        },
      })
    : null;

/** Remitente por defecto (nombre <email>) */
const defaultFrom = process.env.SMTP_FROM || `${process.env.APP_NAME||"WebBase"} <${process.env.SMTP_USER ?? "noreply@localhost"}>`;

/**
 * Envía un email. Retorna true si se envió, false si falló o no hay SMTP configurado.
 */
export async function sendEmail(options: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<boolean> {
  if (!transporter) {
    logger.warn("[email] SMTP no configurado (SMTP_HOST, SMTP_USER). No se envía correo.");
    return false;
  }

  try {
    await transporter.sendMail({
      from: defaultFrom,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html ?? options.text.replace(/\n/g, "<br>"),
    });
    logger.info({ to: options.to, subject: options.subject }, "[email] enviado");
    return true;
  } catch (err) {
    logger.error({ err, to: options.to }, "[email] error al enviar");
    return false;
  }
}
