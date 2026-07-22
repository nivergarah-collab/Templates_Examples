import "./config/env.config.js";
import express from "express";
import cookieParser from "cookie-parser";
import { engine } from "express-handlebars";
import { Server as HTTPServer } from "http";
import mongoose from "mongoose";
import passport from "passport";
import { env } from "./config/env.config.js";
import { initPassport } from "./config/passport.config.js";
import { connectWebSocket } from "./websocket.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";
import { __dirname } from "./utils/constantsUtil.js";
import sessionsRouter from "./routes/sessionsRouter.js";
import productRouter from "./routes/productRouter.js";
import viewsRouter from "./routes/viewsRouter.js";

const app = express();
const httpServer = HTTPServer.createServer(app);

app.use(cookieParser(env.jwtSecret));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(express.static(`${__dirname}/../../public`));

app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", `${__dirname}/../views`);

initPassport();
app.use(passport.initialize());

app.use("/api/sessions", sessionsRouter);
app.use("/api/products", productRouter);
app.use("/", viewsRouter);

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await mongoose.connect(env.mongoUri);
    console.log("Conectado a MongoDB");
    httpServer.listen(env.port, () => {
      console.log(`Servidor escuchando en puerto ${env.port}`);
    });
    connectWebSocket(httpServer);
  } catch (err) {
    console.error("Error al iniciar servidor:", err);
  }
}

startServer();

export default app;
