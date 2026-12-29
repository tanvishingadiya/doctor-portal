const authModel = require("../../auth/auth.model");
const jwtService = require("../../../services/jwt.service");
const messageModel = require("./message.model");
const messageService = require("./message.service");

const allowedClaims = new Set(["sub", "token_version", "iat", "exp"]);


const makeSocketError = (message, status) => {
  const error = new Error(message);
  error.data = { status };
  return error;
};

const authenticateMessageSocket = async (socket, next) => {
  const handshakeToken = socket.handshake.auth?.token;
  const authorization = socket.handshake.headers?.authorization;
  const bearerMatch =
    typeof authorization === "string"
      ? authorization.match(/^Bearer\s+(\S+)$/i)
      : null;
  const token =
    typeof handshakeToken === "string" ? handshakeToken : bearerMatch?.[1];

  if (typeof token !== "string" || !token.trim()) {
    return next(makeSocketError("Authentication required.", 401));
  }

  try {
    const claims = jwtService.verifyAccessToken(token);

    if (
      !claims ||
      typeof claims !== "object" ||
      Array.isArray(claims) ||
      Object.keys(claims).some((claim) => !allowedClaims.has(claim)) ||
      typeof claims.sub !== "string" ||
      !/^[1-9]\d*$/.test(claims.sub) ||
      !Number.isSafeInteger(claims.iat) ||
      !Number.isSafeInteger(claims.exp) ||
      claims.exp <= claims.iat
    ) {
      return next(makeSocketError("Invalid access token.", 401));
    }

    const tokenVersion = claims.token_version ?? 0;
    const userId = Number(claims.sub);

    if (
      !Number.isSafeInteger(userId) ||
      !Number.isSafeInteger(tokenVersion) ||
      tokenVersion < 0
    ) {
      return next(makeSocketError("Invalid access token.", 401));
    }

    const user = await authModel.findAuthenticatedUserById(userId);

    if (!user || user.token_version !== tokenVersion) {
      return next(makeSocketError("Invalid access token.", 401));
    }

    if (!["Doctor", "Patient"].includes(user.role_name)) {
      return next(makeSocketError("Messaging access is not allowed.", 403));
    }

    socket.data.user = {
      id: user.id,
      email: user.email,
      roleName: user.role_name,
    };

    return next();
  } catch (error) {
    if (error.code === "JWT_CONFIGURATION_ERROR") {
      return next(makeSocketError("Authentication service unavailable.", 503));
    }

    if (error.name === "TokenExpiredError") {
      return next(makeSocketError("Access token has expired.", 401));
    }

    if (error.name === "JsonWebTokenError") {
      return next(makeSocketError("Invalid access token.", 401));
    }

    return next(makeSocketError("Could not authenticate connection.", 500));
  }
};

const parseConversationId = (value) => {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !/^[1-9]\d*$/.test(String(value))
  ) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id <= 2147483647 ? id : null;
};

const sendResult = (socket, callback, result) => {
  if (typeof callback === "function") {
    callback(result);
  } else {
    socket.emit("messages:error", result);
  }
};

const registerMessageSocket = (io) => {
  io.on("connection", (socket) => {
    const user = socket.data.user;
    socket.join(`user:${user.id}`);

    socket.on("conversation:join", async (payload = {}, callback) => {
      try {
        const conversationId = parseConversationId(payload.conversationId);

        if (!conversationId) {
          return sendResult(socket, callback, {
            success: false,
            message: "Invalid conversation ID.",
          });
        }

        const conversation = await messageModel.findConversationForUser(
          user.id,
          user.roleName,
          conversationId
        );

        if (!conversation) {
          return sendResult(socket, callback, {
            success: false,
            message: "Conversation not found.",
          });
        }

        const room = `conversation:${conversationId}`;
        await socket.join(room);

        const peerUserId =
          user.roleName === "Doctor"
            ? conversation.patientUserId
            : conversation.doctorUserId;
        const peerSockets = await io.in(`user:${peerUserId}`).fetchSockets();

        socket.emit("presence:update", {
          userId: peerUserId,
          role: user.roleName === "Doctor" ? "Patient" : "Doctor",
          online: peerSockets.length > 0,
        });

        socket.to(room).emit("presence:update", {
          userId: user.id,
          role: user.roleName,
          online: true,
        });

        return sendResult(socket, callback, {
          success: true,
          data: { conversationId },
        });
      } catch {
        return sendResult(socket, callback, {
          success: false,
          message: "Could not join conversation.",
        });
      }
    });

    socket.on("message:send", async (payload = {}, callback) => {
      try {
        const conversationId = parseConversationId(payload.conversationId);

        if (!conversationId) {
          return sendResult(socket, callback, {
            success: false,
            message: "Invalid conversation ID.",
          });
        }

        const message = await messageService.sendTextMessage(
          user.id,
          user.roleName,
          conversationId,
          payload.text
        );

        const room = `conversation:${conversationId}`;
        await socket.join(room);
        io.to(room).emit("message:new", message);

        return sendResult(socket, callback, {
          success: true,
          data: message,
        });
      } catch (error) {
        return sendResult(socket, callback, {
          success: false,
          message:
            error.status && error.status < 500
              ? error.message
              : "Could not send message.",
        });
      }
    });

    socket.on("conversation:read", async (payload = {}, callback) => {
      try {
        const conversationId = parseConversationId(payload.conversationId);

        if (!conversationId) {
          return sendResult(socket, callback, {
            success: false,
            message: "Invalid conversation ID.",
          });
        }

        const result = await messageService.markConversationRead(
          user.id,
          user.roleName,
          conversationId
        );

        io.to(`conversation:${conversationId}`).emit("conversation:read", {
          conversationId,
          readerUserId: user.id,
          updatedCount: result.updatedCount,
        });

        return sendResult(socket, callback, {
          success: true,
          data: result,
        });
      } catch (error) {
        return sendResult(socket, callback, {
          success: false,
          message:
            error.status && error.status < 500
              ? error.message
              : "Could not update read status.",
        });
      }
    });

    socket.on("disconnecting", () => {
      const conversationRooms = [...socket.rooms].filter((room) =>
        room.startsWith("conversation:")
      );

      setTimeout(async () => {
        try {
          const remainingSockets = await io
            .in(`user:${user.id}`)
            .fetchSockets();

          if (remainingSockets.length === 0) {
            for (const room of conversationRooms) {
              io.to(room).emit("presence:update", {
                userId: user.id,
                role: user.roleName,
                online: false,
              });
            }
          }
        } catch {
          // Presence is best-effort. A disconnect should still complete.
        }
      }, 0);
    });
  });
};

module.exports = {
  authenticateMessageSocket,
  registerMessageSocket,
};
