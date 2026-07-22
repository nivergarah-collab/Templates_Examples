/**
 * sessionsRouter.js — Rutas de autenticacion y sesiones
 *
 * Proposito:
 *   Define los endpoints para registro, login, logout, perfil actual,
 *   recuperacion de contrasena y administracion de usuarios.
 *
 * Endpoints:
 *   POST /api/sessions/register         -> registrar nuevo usuario
 *   POST /api/sessions/login            -> iniciar sesion
 *   GET  /api/sessions/current          -> obtener usuario actual
 *   POST /api/sessions/logout           -> cerrar sesion
 *   POST /api/sessions/forgot-password  -> solicitar reset de contrasena
 *   POST /api/sessions/reset-password   -> ejecutar reset de contrasena
 *   GET  /api/sessions/users            -> listar usuarios (admin)
 *   DELETE /api/sessions/users/:uid     -> eliminar usuario (admin)
 *
 * Personalizacion:
 *   - Agrega rutas para refresh tokens, OAuth, etc.
 *   - Modifica los middlewares de autenticacion segun necesidad.
 */

import { Router } from "express";
import {
  register,
  login,
  current,
  logout,
  forgotPassword,
  resetPassword,
  listUsers,
  deleteUser,
} from "../controllers/sessionController.js";
import { authenticateCurrent, authorize } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/current", authenticateCurrent, current);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/users", authenticateCurrent, authorize("admin"), listUsers);
router.delete("/users/:uid", authenticateCurrent, authorize("admin"), deleteUser);

export default router;
