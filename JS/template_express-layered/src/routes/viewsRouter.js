/**
 * viewsRouter.js — Rutas de vistas SSR (Handlebars)
 *
 * Proposito:
 *   Define las rutas que renderizan paginas HTML del lado del servidor.
 *   Las rutas protegidas usan authenticateView; las publicas no.
 *
 * Endpoints:
 *   GET  /                       -> redirige segun rol
 *   GET  /login                  -> formulario de login
 *   GET  /register               -> formulario de registro
 *   GET  /forgot-password        -> formulario de recuperacion
 *   GET  /reset-password/:token  -> formulario de reset
 *   GET  /profile                -> perfil del usuario
 *   GET  /products               -> listado de productos (usuarios)
 *   GET  /realtimeproducts       -> panel admin en tiempo real
 *   GET  /cart/:cid              -> carrito del usuario
 *
 * Personalizacion:
 *   - Las rutas de vistas que no existen aun (products, cart) tienen
 *     controladores placeholder. Implementalos cuando agregues las entidades.
 *   - Cambia redirectIfAuthenticated por authenticateView segun la pagina.
 */

import { Router } from "express";
import {
  home,
  login,
  register,
  profile,
  forgotPassword,
  resetPassword,
  productList,
  realTimeProducts,
  cart,
} from "../controllers/viewController.js";
import {
  authenticateView,
  redirectIfAuthenticated,
  authorizeView,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authenticateView, home);
router.get("/login", redirectIfAuthenticated, login);
router.get("/register", redirectIfAuthenticated, register);
router.get("/forgot-password", forgotPassword);
router.get("/reset-password/:token", resetPassword);
router.get("/profile", authenticateView, profile);
router.get("/products", authenticateView, authorizeView("user"), productList);
router.get("/realtimeproducts", authenticateView, authorizeView("admin"), realTimeProducts);
router.get("/cart/:cid", authenticateView, cart);

export default router;
