require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const {
  authenticateMessageSocket,
  registerMessageSocket,
} = require("./api/doctor/messages/message.socket");
const { registerLobbySocket } = require("./api/doctor/lobby/lobby.socket");

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST"],
  },
});

io.use(authenticateMessageSocket);
registerMessageSocket(io);
registerLobbySocket(io);

io.on("connection", (socket) => {
  socket.emit("messages:ready", {
    userId: socket.data.user.id,
    role: socket.data.user.roleName,
  });
});

app.set("io", io);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
