import "./bootstrap";
import "reflect-metadata";
import "express-async-errors";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import * as Sentry from "@sentry/node";

import "./database";
import uploadConfig from "./config/upload";
import AppError from "./errors/AppError";
import routes from "./routes";
import { logger } from "./utils/logger";
import queues from "./queues";

// exemplo: busca filas específicas (caso use)
const messageQueue = queues.find(q => q.name === "Message");
// const sendScheduledMessages = queues.find(q => q.name === "SendScheduledMessages");

// se não usar essas filas, basta remover o uso delas mais abaixo.

Sentry.init({ dsn: process.env.SENTRY_DSN });

const app = express();

// 🟢 Agora essas variáveis existem e são válidas
app.set("queues", {
  messageQueue,
  // sendScheduledMessages
});

app.use(
  cors({
    credentials: true,
    origin: process.env.FRONTEND_URL
  })
);

app.use(cookieParser());
app.use(express.json());
app.use(Sentry.Handlers.requestHandler());
app.use("/public", express.static(uploadConfig.directory));
app.use(routes);

app.use(Sentry.Handlers.errorHandler());

app.use(async (err: Error, req: Request, res: Response, _: NextFunction) => {
  if (err instanceof AppError) {
    logger.warn(err);
    return res.status(err.statusCode).json({ error: err.message });
  }

  logger.error(err);
  return res.status(500).json({ error: "Internal server error" });
});

export default app;
