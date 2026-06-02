import { Server } from "socket.io";
import { env } from "../config/env.js";

let io;

export function initSocket(server) {
  io = new Server(server, {
    cors: { origin: env.clientUrls, credentials: true }
  });

  io.on("connection", (socket) => {
    socket.on("join:staff", () => socket.join("staff"));
    socket.on("join:table", (tableId) => socket.join(`table:${tableId}`));
    socket.on("disconnect", () => {});
  });
}

export function emitToStaff(event, payload) {
  io?.to("staff").emit(event, payload);
}

export function emitToTable(tableId, event, payload) {
  io?.to(`table:${tableId}`).emit(event, payload);
}
