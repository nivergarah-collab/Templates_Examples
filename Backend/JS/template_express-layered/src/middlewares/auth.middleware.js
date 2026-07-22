/**
 * auth.middleware.js — Middlewares de autenticacion y autorizacion
 *
 * Proposito:
 *   Protege rutas verificando que el usuario este autenticado (JWT valido)
 *   y que tenga el rol adecuado. Separa la logica de autenticacion
 *   (quien eres) de la autorizacion (que puedes hacer).
 *
 * Middlewares disponibles:
 *   - authenticateJWT      -> requiere token valido, 401 si no
 *   - authenticateCurrent  -> igual pero para vistas (puede redirigir)
 *   - authorize(...roles)  -> permite solo ciertos roles (API)
 *   - authorizeView(...roles) -> permite solo ciertos roles (vistas)
 *   - authenticateView     -> redirige a /login si no autenticado
 *   - redirectIfAuthenticated -> redirige a / si ya autenticado
 *
 * Flujo tipico en ruta:
 *   router.get("/ruta", authenticateJWT, authorize("admin"), controller)
 *
 * Personalizacion:
 *   - Agrega middlewares por recurso (ej. authorizeCartOwner).
 *   - Combina authorizeView con authenticateView para vistas protegidas.
 */

import passport from "passport";

export const authenticateJWT = (req, res, next) => {
  passport.authenticate("jwt", { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ status: "error", message: "No autorizado" });
    }
    req.user = user;
    next();
  })(req, res, next);
};

export const authenticateCurrent = (req, res, next) => {
  passport.authenticate("current", { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ status: "error", message: "No autorizado" });
    }
    req.user = user;
    next();
  })(req, res, next);
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ status: "error", message: "No autenticado" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ status: "error", message: "No tienes permisos" });
    }
    next();
  };
};

export const authenticateView = (req, res, next) => {
  passport.authenticate("current", { session: false }, (err, user) => {
    if (err) return next(err);
    if (!user) return res.redirect("/login");
    req.user = user;
    next();
  })(req, res, next);
};

export const redirectIfAuthenticated = (req, res, next) => {
  passport.authenticate("current", { session: false }, (err, user) => {
    if (user) return res.redirect("/");
    next();
  })(req, res, next);
};

export const authorizeView = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return res.redirect("/login");
    if (!roles.includes(req.user.role)) {
      return res.status(403).render("notFound", {
        title: "Acceso denegado",
        message: "No tienes permisos para acceder a esta pagina",
      });
    }
    next();
  };
};
