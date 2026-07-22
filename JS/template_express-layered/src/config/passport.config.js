/**
 * passport.config.js — Estrategias de autenticacion Passport
 *
 * Proposito:
 *   Define las estrategias de autenticacion (local y JWT) y las funciones
 *   de generacion/verificacion de tokens. Se invoca initPassport() desde
 *   app.js antes de passport.initialize().
 *
 * Estrategias incluidas:
 *   - "login" (LocalStrategy):  email + password contra BD con bcrypt.
 *   - "jwt"   (JWTStrategy):    extrae token de cookie "tokens" o header
 *                                Authorization Bearer, busca user por ID.
 *   - "current" (JWTStrategy):  identica a "jwt", separada para poder
 *                                aplicar distinto manejo de errores en rutas
 *                                de vista vs API.
 *
 * Tokens:
 *   - generateToken(user):       token estandar 24h, payload { id, email, role }.
 *   - generateResetToken(user):  token para reset de password, 1h de vigencia,
 *                                firmado con secret + hash actual del password
 *                                (invalida token si cambia la contraseña).
 *   - verifyResetToken(token, user): verifica firma, expiracion y proposito.
 *
 * Personalizacion:
 *   - Cambiar expiresIn en generateToken para sesiones mas cortas/largas.
 *   - Agregar nuevas estrategias con passport.use("nombre", new XStrategy(...)).
 *   - Modificar cookieName si usas otro nombre de cookie.
 */

import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as JWTStrategy, ExtractJwt } from "passport-jwt";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "./env.config.js";
import { userRepository } from "../repositories/userRepository.js";

const cookieName = "tokens";
const cookieExtractor = (req) => req?.cookies?.[cookieName] || null;

export function initPassport() {
  passport.use(
    "login",
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await userRepository.getUserByEmail(email);
          if (!user) return done(null, false, { message: "Credenciales invalidas" });
          const match = await bcrypt.compare(password, user.password);
          if (!match) return done(null, false, { message: "Credenciales invalidas" });
          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  const jwtOptions = {
    jwtFromRequest: ExtractJwt.fromExtractors([
      cookieExtractor,
      ExtractJwt.fromAuthHeaderAsBearerToken(),
    ]),
    secretOrKey: env.jwtSecret,
  };

  passport.use(
    "jwt",
    new JWTStrategy(jwtOptions, async (payload, done) => {
      try {
        const user = await userRepository.getUserByID(payload.id);
        if (!user) return done(null, false);
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.use(
    "current",
    new JWTStrategy(jwtOptions, async (payload, done) => {
      try {
        const user = await userRepository.getUserByID(payload.id);
        if (!user) return done(null, false);
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );
}

export function generateToken(user) {
  return jwt.sign({ id: user._id, email: user.email, role: user.role }, env.jwtSecret, {
    expiresIn: "24h",
  });
}

export function generateResetToken(user) {
  return jwt.sign(
    { id: user._id, purpose: "password-reset" },
    env.jwtSecret + user.password,
    { expiresIn: "1h" }
  );
}

export function verifyResetToken(token, user) {
  try {
    const payload = jwt.verify(token, env.jwtSecret + user.password);
    return payload.purpose === "password-reset" && payload.id === user._id.toString();
  } catch {
    return false;
  }
}
