import { Server } from "socket.io";
import { message } from "../config/constant/messages";
import logger from "../utils/logger";
import http from "node:http";
import { env } from "../config/env";
import jwt from "jsonwebtoken";

let io: Server;
const JWT_SECRET = env.JWT_SECRET;

// ─── Initialisation ─────────────────────────────────────────────────────────

export const initSocket = (server: http.Server) => {
  const corsOrigin = process.env.CORS_ORIGIN || "*";
  io = new Server(server, {
    cors: {
      origin: corsOrigin === "*" ? true : corsOrigin,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  applyAuthMiddleware(io);

  io.on("connection", async (socket) => {
    const userId = socket.data.userId;

    // Every authenticated user auto-joins their personal room for direct pushes
    socket.join(userId);
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error(message.errors.socketNotInitialized);
  }
  return io;
};

// ─── Auth middleware ────────────────────────────────────────────────────────

function applyAuthMiddleware(ioServer: Server): void {
  ioServer.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(" ")[1];

      if (!token) return next(new Error(message.errors.authTokenMissing));
      const decoded: any = jwt.verify(token, JWT_SECRET, {
        algorithms: ["HS256"],
      });
      socket.data.userId = decoded.sub;
      next();
    } catch (err) {
      logger.error(
        `Token verification failed: ${err instanceof Error ? err.stack : JSON.stringify(err)}`,
      );
      return next(new Error(message.errors.invalidOrExpiredToken));
    }
  });
}
