/**
 * websocket.js — Configuracion de Socket.IO
 *
 * Proposito:
 *   Establece la conexion WebSocket usando Socket.IO sobre el servidor HTTP.
 *   Incluye autenticacion mediante JWT extraido de cookies y validacion de rol.
 *
 * Uso esperado:
 *   El cliente se conecta con su cookie de sesion. El servidor verifica el token
 *   y solo permite conexiones de usuarios autenticados (opcional: filtro por rol).
 *   Cada evento de negocio se define como metodo de un objeto eventsMap para
 *   mantener el codigo organizado y escalable.
 *
 * Flujo:
 *   servidor HTTP -> io(server) -> middleware de autenticacion -> eventos
 *
 * Integracion:
 *   Se llama a connectWebSocket(httpServer) desde app.js una vez que el servidor
 *   esta escuchando. No requiere importacion adicional en rutas.
 *
 * Eventos incluidos:
 *   - connection: autentica y registra al usuario conectado
 *   - createProduct (admin): crea un producto y emite publishProducts a todos
 *   - deleteProduct  (admin): elimina un producto y emite publishProducts a todos
 *
 * Personalizacion:
 *   - Agrega nuevos eventos en el objeto eventsMap dentro del callback de connection
 *   - Si necesitas mas ambitos (rooms), usa socket.join() y io.to().emit()
 */

import { Server as SocketServer } from "socket.io";
import cookie from "cookie";
import jwt from "jsonwebtoken";
import { env } from "./config/env.config.js";
import { productRepository } from "./repositories/productRepository.js";

export function connectWebSocket(httpServer) {
  const io = new SocketServer(httpServer);

  io.use((socket, next) => {
    const cookies = cookie.parse(socket.handshake.headers.cookie || "");
    const token = cookies.tokens;
    if (!token) {
      return next(new Error("Autenticacion requerida"));
    }
    try {
      const payload = jwt.verify(token, env.jwtSecret);
      socket.user = payload;
      next();
    } catch {
      next(new Error("Token invalido o expirado"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Cliente conectado: ${socket.user.email}`);

    const eventsMap = {
      createProduct: async (data) => {
        if (socket.user.role !== "admin") {
          return socket.emit("statusError", { message: "No autorizado" });
        }
        try {
          await productRepository.createProduct(data);
          const products = await productRepository.getAllProducts({ limit: 100 });
          io.emit("publishProducts", products.docs);
        } catch (err) {
          socket.emit("statusError", { message: err.message });
        }
      },

      deleteProduct: async (pid) => {
        if (socket.user.role !== "admin") {
          return socket.emit("statusError", { message: "No autorizado" });
        }
        try {
          await productRepository.deleteProduct(pid);
          const products = await productRepository.getAllProducts({ limit: 100 });
          io.emit("publishProducts", products.docs);
        } catch (err) {
          socket.emit("statusError", { message: err.message });
        }
      },
    };

    Object.entries(eventsMap).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    socket.on("disconnect", () => {
      console.log(`Cliente desconectado: ${socket.user.email}`);
    });
  });

  return io;
}
