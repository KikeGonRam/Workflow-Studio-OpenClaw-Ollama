import { useEffect, useState } from "react";
import { io } from "socket.io-client";

/** Estado de las integraciones que envía el servidor al conectar. */
export function useWebSocket() {
  const [status, setStatus] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = io(window.location.origin, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });
    socket.on("connect", () => setIsConnected(true));
    socket.on("disconnect", () => setIsConnected(false));
    socket.on("status:update", setStatus);
    return () => {
      socket.disconnect();
    };
  }, []);

  return { status, isConnected };
}
