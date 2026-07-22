/**
 * viewController.js — Controlador de vistas (SSR con Handlebars)
 *
 * Proposito:
 *   Renderiza las paginas HTML del lado del servidor. Cada metodo prepara
 *   los datos necesarios y llama a res.render() con la vista correspondiente.
 *
 * Metodos disponibles:
 *   - home             -> redirige segun rol (admin a realtime, user a products)
 *   - login            -> renderiza formulario de login
 *   - register         -> renderiza formulario de registro
 *   - profile          -> renderiza perfil del usuario
 *   - forgotPassword   -> renderiza formulario de recuperacion
 *   - resetPassword    -> valida token y renderiza formulario de reset
 *   - productList      -> renderiza listado de productos con paginacion
 *   - realTimeProducts -> renderiza panel admin con WebSocket
 *   - cart             -> renderiza vista del carrito
 *
 * Personalizacion:
 *   - Agrega metodos para nuevas vistas.
 *   - Si usas un motor distinto a Handlebars, cambia res.render().
 */

import { userRepository } from "../repositories/userRepository.js";
import { productRepository } from "../repositories/productRepository.js";
import { verifyResetToken } from "../config/passport.config.js";
import { UserDTO } from "../dto/userDTO.js";
import { ProductDTO } from "../dto/productDTO.js";
import jwt from "jsonwebtoken";

export const home = (req, res) => {
  if (req.user.role === "admin") {
    return res.redirect("/realtimeproducts");
  }
  res.redirect("/products");
};

export const login = (req, res) => {
  res.render("login", { title: "Iniciar sesion" });
};

export const register = (req, res) => {
  res.render("register", { title: "Registrarse" });
};

export const profile = async (req, res, next) => {
  try {
    const user = await userRepository.getUserByID(req.user._id);
    res.render("profile", { title: "Mi perfil", user: new UserDTO(user) });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = (req, res) => {
  res.render("forgotPassword", { title: "Recuperar contrasena" });
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    let payload;
    try {
      payload = jwt.decode(token);
    } catch {
      return res.render("notFound", { title: "Error", message: "Token invalido" });
    }

    const user = await userRepository.getUserByID(payload.id, true);
    if (!user || !verifyResetToken(token, user)) {
      return res.render("notFound", { title: "Error", message: "Token invalido o expirado" });
    }

    res.render("resetPassword", { title: "Nueva contrasena", token });
  } catch (err) {
    next(err);
  }
};

export const productList = async (req, res, next) => {
  try {
    const { limit = 6, page = 1, sort, category } = req.query;
    const result = await productRepository.getAllProducts({ limit, page, sort, category });
    const products = result.docs.map((p) => new ProductDTO(p));

    res.render("index", {
      title: "Productos",
      products,
      totalPages: result.totalPages,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      limit: result.limit,
    });
  } catch (err) {
    next(err);
  }
};

export const realTimeProducts = async (req, res, next) => {
  try {
    const result = await productRepository.getAllProducts({ limit: 100 });
    const products = result.docs.map((p) => new ProductDTO(p));
    res.render("realTimeProducts", { title: "Productos en tiempo real", products });
  } catch (err) {
    next(err);
  }
};

export const cart = (req, res) => {
  res.render("cart", { title: "Mi carrito" });
};
