/**
 * env.config.js — Carga y validacion de variables de entorno
 *
 * Proposito:
 *   Centralizar el acceso a las variables de entorno. Este archivo se importa
 *   lo antes posible (primera linea de app.js) para que dotenv cargue el .env
 *   antes que cualquier otro modulo.
 *
 * Uso esperado:
 *   - No importar .env manualmente en ningun otro lado.
 *   - Acceder siempre via: import { env } from "src/config/env.config.js"
 *   - Si agregas una variable nueva al .env, agregala tambien aqui.
 *
 * Flujo:
 *   dotenv.config() -> validacion de obligatorias -> objeto congelado
 *
 * Personalizacion:
 *   - Agrega nuevas variables validadas en el objeto env.
 *   - Para opcionales usa || con valor por defecto.
 *   - Para obligatorias lanza error si no existen.
 */

import dotenv from "dotenv";
dotenv.config();

const required = ["MONGODB_URI", "JWT_SECRET"];
required.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Variable de entorno obligatoria faltante: ${key}`);
  }
});

export const env = Object.freeze({
  port: parseInt(process.env.PORT, 10) || 3000,
  appUrl: process.env.APP_URL || "http://localhost:3000",
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  nodeEnv: process.env.NODE_ENV || "development",
  emailService: process.env.EMAIL_SERVICE || "gmail",
  emailUser: process.env.EMAIL_USER,
  emailPass: process.env.EMAIL_PASS,
});
