"use client";

import { useEffect, useMemo } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL } from "@/lib/constants";

export function useSocket(room?: { type: "staff" | "table"; id?: string }) {
  const socket = useMemo(() => io(SOCKET_URL, { autoConnect: false }), []);

  useEffect(() => {
    socket.connect();
    if (room?.type === "staff") socket.emit("join:staff");
    if (room?.type === "table" && room.id) socket.emit("join:table", room.id);
    return () => {
      socket.disconnect();
    };
  }, [room?.id, room?.type, socket]);

  return socket;
}
