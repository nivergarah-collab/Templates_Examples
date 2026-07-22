/**
 * sessionController.js — Controlador de autenticacion y sesiones
 *
 * Proposito:
 *   Maneja el registro, login, logout, perfil actual, recuperacion de
 *   contrasena y administracion de usuarios. Cada metodo recibe req/res,
 *   delega la logica a servicios/repositorios y responde al cliente.
 *
 * Metodos disponibles:
 *   - register       -> crea usuario, setea cookie JWT, responde UserDTO
 *   - login          -> autentica, setea cookie JWT, responde UserDTO
 *   - current        -> devuelve UserDTO del usuario autenticado
 *   - logout         -> limpia cookie JWT
 *   - forgotPassword -> envia email con token de reset
 *   - resetPassword  -> valida token y actualiza password
 *   - listUsers      -> lista todos los usuarios (admin)
 *   - deleteUser     -> elimina usuario por ID (admin)
 *
 * Flujo tipico (login):
 *   Request -> authenticate("login") -> controller.login()
 *   -> generateToken() -> set cookie -> respond UserDTO
 *
 * Personalizacion:
 *   - Agrega validacion extra de datos en el controlador si lo requieres.
 *   - Si necesitas refresh tokens, agrega el metodo refresh() aqui.
 */

import passport from "passport";
import bcrypt from "bcrypt";
import { UserDTO } from "../dto/userDTO.js";
import { userRepository } from "../repositories/userRepository.js";
import { env } from "../config/env.config.js";
import {
  generateToken,
  generateResetToken,
  verifyResetToken,
} from "../config/passport.config.js";
import { emailService } from "../services/emailService.js";
import jwt from "jsonwebtoken";

export const register = async (req, res, next) => {
  try {
    const { first_name, last_name, email, age, password } = req.body;

    if (!first_name || !last_name || !email || age == null || !password) {
      return res.status(400).json({ status: "error", message: "Todos los campos son obligatorios" });
    }
    if (password.length < 8) {
      return res.status(400).json({ status: "error", message: "La contrasena debe tener al menos 8 caracteres" });
    }

    const exists = await userRepository.getUserByEmail(email);
    if (exists) {
      return res.status(409).json({ status: "error", message: "El email ya esta registrado" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await userRepository.createUser({
      first_name,
      last_name,
      email,
      age,
      password: hashedPassword,
    });

    const token = generateToken(user);
    res.cookie("tokens", token, {
      httpOnly: true,
      sameSite: "Strict",
      secure: env.nodeEnv === "production",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(201).json({ status: "success", payload: new UserDTO(user) });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  passport.authenticate("login", { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ status: "error", message: info.message });
    }
    const token = generateToken(user);
    res.cookie("tokens", token, {
      httpOnly: true,
      sameSite: "Strict",
      secure: env.nodeEnv === "production",
      maxAge: 24 * 60 * 60 * 1000,
    });
    res.json({ status: "success", payload: new UserDTO(user) });
  })(req, res, next);
};

export const current = (req, res) => {
  res.json({ status: "success", payload: new UserDTO(req.user) });
};

export const logout = (req, res) => {
  res.clearCookie("tokens");
  res.json({ status: "success", message: "Sesion finalizada" });
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ status: "error", message: "Email requerido" });
    }

    // Siempre responder generico por seguridad (no revelar si el email existe)
    const user = await userRepository.getUserByEmail(email);
    if (user) {
      const token = generateResetToken(user);
      await emailService.sendPasswordResetEmail(email, token);
    }

    res.json({ status: "success", message: "Si el email existe, recibiras un enlace de recuperacion" });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ status: "error", message: "Token y contrasena requeridos" });
    }

    let payload;
    try {
      payload = jwt.decode(token);
    } catch {
      return res.status(400).json({ status: "error", message: "Token invalido" });
    }

    const user = await userRepository.getUserByID(payload.id, true);
    if (!user) {
      return res.status(400).json({ status: "error", message: "Usuario no encontrado" });
    }

    if (!verifyResetToken(token, user)) {
      return res.status(400).json({ status: "error", message: "Token invalido o expirado" });
    }

    const samePassword = await bcrypt.compare(password, user.password);
    if (samePassword) {
      return res.status(400).json({ status: "error", message: "La nueva contrasena no puede ser igual a la anterior" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await userRepository.updateUser(user._id, { password: hashedPassword });

    res.json({ status: "success", message: "Contrasena actualizada correctamente" });
  } catch (err) {
    next(err);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const result = await userRepository.getAllUsers();
    const users = result.documents.map((u) => new UserDTO(u));
    res.json({ status: "success", payload: users });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { uid } = req.params;
    const deleted = await userRepository.deleteUser(uid);
    if (!deleted) {
      return res.status(404).json({ status: "error", message: "Usuario no encontrado" });
    }
    res.json({ status: "success", message: "Usuario eliminado" });
  } catch (err) {
    next(err);
  }
};
