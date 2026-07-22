/**
 * error.middleware.js — Middlewares de manejo de errores
 *
 * Proposito:
 *   Centraliza el manejo de errores HTTP. Dos middlewares:
 *     1. notFound: atrapa rutas inexistentes (404).
 *     2. errorHandler: captura errores lanzados con next(err) y responde
 *        con el codigo y mensaje adecuados segun el tipo de error.
 *
 * Tipos de error manejados:
 *   - CastError (ID invalido de MongoDB)       -> 400
 *   - Codigo 11000 (duplicado en MongoDB)      -> 409
 *   - TokenExpiredError / JsonWebTokenError    -> 401
 *   - Error generico                           -> 500
 *
 * Personalizacion:
 *   - Agrega nuevos tipos de error en el switch de errorHandler.
 *   - Para vistas, puedes renderizar una pagina de error en vez de JSON.
 */

export const notFound = (req, res) => {
  res.status(404).json({ status: "error", message: "Ruta no encontrada" });
};

export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  if (err.name === "CastError") {
    return res.status(400).json({ status: "error", message: "ID invalido" });
  }

  if (err.code === 11000) {
    return res.status(409).json({ status: "error", message: "El recurso ya existe (duplicado)" });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({ status: "error", message: "Token expirado" });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({ status: "error", message: "Token invalido" });
  }

  res.status(err.statusCode || 500).json({
    status: "error",
    message: err.message || "Error interno del servidor",
  });
};
