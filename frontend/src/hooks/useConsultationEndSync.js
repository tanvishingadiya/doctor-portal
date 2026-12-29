import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../services/apiClient";
import { authStore } from "../services/store/authStore";

// A status refresh also covers a missed event or a temporary socket disconnect.
export const useConsultationEndSync = (appointmentId, loadAppointment, onRemoteEnd) => {
  const callbackRef = useRef(onRemoteEnd);
  useEffect(() => { callbackRef.current = onRemoteEnd; }, [onRemoteEnd]);

  useEffect(() => {
    const token = authStore.getToken();
    if (!appointmentId || !token) return undefined;
    let active = true;
    let ended = false;
    let refreshing = false;
    const finish = () => {
      if (!active || ended) return;
      ended = true;
      callbackRef.current?.();
    };
    const refresh = async () => {
      if (!active || ended || refreshing) return;
      refreshing = true;
      try {
        const appointment = await loadAppointment(appointmentId);
        const status = String(appointment?.status || "").trim().toLowerCase();
        if (["completed", "cancelled", "canceled", "no_show"].includes(status)) finish();
      } catch { /* A later refresh can recover from a temporary connection failure. */ }
      finally { refreshing = false; }
    };
    const socket = io(API_BASE_URL.replace(/\/api\/?$/, ""), { auth: { token }, transports: ["websocket", "polling"] });
    socket.on("connect", () => {
      socket.emit("consultation:subscribe", { appointmentId });
      refresh();
    });
    socket.on("consultation:ended", finish);
    refresh();
    const timer = window.setInterval(refresh, 3000);
    return () => { active = false; window.clearInterval(timer); socket.disconnect(); };
  }, [appointmentId, loadAppointment]);
};
