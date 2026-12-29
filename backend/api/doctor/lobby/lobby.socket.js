const service = require("./lobby.service");

const parseAppointmentId = (value) => {
  const match = String(value || "").match(/^(?:APT-)?0*([1-9]\d*)$/i);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) ? id : null;
};
const respond = (socket, callback, result) => typeof callback === "function" ? callback(result) : socket.emit("call:error", result);

const registerLobbySocket = (io) => io.on("connection", (socket) => {
  socket.on("consultation:subscribe", async ({ appointmentId } = {}, callback) => {
    try {
      const id = parseAppointmentId(appointmentId);
      const participants = id && await service.appointmentParticipants(id);
      const userId = socket.data.user?.id;
      if (!participants || (userId !== participants.doctorUserId && userId !== participants.patientUserId)) {
        return respond(socket, callback, { success: false });
      }
      await socket.join(`consultation:${id}`);
      return respond(socket, callback, { success: true });
    } catch { return respond(socket, callback, { success: false }); }
  });

  socket.on("call:join", async ({ appointmentId } = {}, callback) => {
    try {
      const id = parseAppointmentId(appointmentId);
      if (!id) return respond(socket, callback, { success: false, message: "Invalid appointment ID" });
      const participants = await service.appointmentParticipants(id);
      const user = socket.data.user;
      const allowed = participants && (user.id === participants.doctorUserId || user.id === participants.patientUserId);
      if (!allowed) return respond(socket, callback, { success: false, message: "Appointment is unavailable to this account" });
      const room = `call:${id}`;
      await socket.join(room);
      const peers = (await io.in(room).fetchSockets()).filter((other) => other.id !== socket.id);
      const role = String(user.roleName || "").toLowerCase();
      if (peers.length) {
        socket.to(room).emit("call:peer-joined", { userId: user.id, role: user.roleName });
        if (role === "doctor") {
          peers.filter((peer) => String(peer.data.user?.roleName || "").toLowerCase() === "patient")
            .forEach((peer) => peer.emit("call:incoming", { appointmentId: id }));
        } else if (role === "patient" && peers.some((peer) => String(peer.data.user?.roleName || "").toLowerCase() === "doctor")) {
          socket.emit("call:incoming", { appointmentId: id });
        }
      }
      return respond(socket, callback, { success: true, data: { appointmentId: id, peerPresent: Boolean(peers.length), role: user.roleName } });
    } catch { return respond(socket, callback, { success: false, message: "Could not join consultation" }); }
  });

  socket.on("call:accept", async ({ appointmentId, ready = false } = {}, callback) => {
    try {
      const id = parseAppointmentId(appointmentId);
      const room = id && `call:${id}`;
      if (!id || !socket.rooms.has(room) || String(socket.data.user?.roleName || "").toLowerCase() !== "patient") {
        return respond(socket, callback, { success: false, message: "Only the appointment patient can accept this call" });
      }
      socket.to(room).emit("call:accepted", { appointmentId: id, fromUserId: socket.data.user.id, ready: Boolean(ready) });
      return respond(socket, callback, { success: true });
    } catch { return respond(socket, callback, { success: false, message: "Could not accept call" }); }
  });

  socket.on("call:decline", async ({ appointmentId } = {}, callback) => {
    try {
      const id = parseAppointmentId(appointmentId);
      const room = id && `call:${id}`;
      if (!id || !socket.rooms.has(room) || String(socket.data.user?.roleName || "").toLowerCase() !== "patient") return respond(socket, callback, { success: false, message: "Only the appointment patient can decline this call" });
      socket.to(room).emit("call:declined", { appointmentId: id, fromUserId: socket.data.user.id });
      return respond(socket, callback, { success: true });
    } catch { return respond(socket, callback, { success: false, message: "Could not decline call" }); }
  });

  for (const event of ["call:offer", "call:answer", "call:ice-candidate"]) {
    socket.on(event, async (payload = {}, callback) => {
      try {
        const id = parseAppointmentId(payload.appointmentId);
        const room = id && `call:${id}`;
        if (!id || !socket.rooms.has(room)) return respond(socket, callback, { success: false, message: "Join the appointment call first" });
        const data = payload.data;
        if (!data || JSON.stringify(data).length > 20000) return respond(socket, callback, { success: false, message: "Invalid signaling payload" });
        socket.to(room).emit(event, { appointmentId: id, fromUserId: socket.data.user.id, data });
        return respond(socket, callback, { success: true });
      } catch { return respond(socket, callback, { success: false, message: "Could not relay call signal" }); }
    });
  }
});

module.exports = { registerLobbySocket };
