import { Server } from "socket.io";
import User from "../models/User.js";
import Message from "../models/Message.js";

let io;
const userSocketMap = new Map();

const setUserStatus = async (userId, status) => {
  await User.findByIdAndUpdate(userId, {
    onlineStatus: status,
    ...(status === "offline" ? { lastSeen: new Date() } : {}),
  }).catch(() => {});
};

const addUserSocket = (userId, socketId) => {
  if (!userSocketMap.has(String(userId))) {
    userSocketMap.set(String(userId), new Set());
  }
  userSocketMap.get(String(userId)).add(socketId);
};

const removeUserSocket = (userId, socketId) => {
  const sockets = userSocketMap.get(String(userId));
  if (!sockets) {
    return 0;
  }

  sockets.delete(socketId);
  if (sockets.size === 0) {
    userSocketMap.delete(String(userId));
    return 0;
  }

  return sockets.size;
};

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
    pingTimeout: 60000,
  });

  io.on("connection", (socket) => {
    socket.on("setup", async (userData) => {
      if (!userData?._id) {
        return;
      }

      const userId = String(userData._id);
      socket.data.userId = userId;
      socket.join(userId);
      addUserSocket(userId, socket.id);
      await setUserStatus(userId, "online");

      socket.emit("connected");
      io.emit("user_status_changed", { userId, onlineStatus: "online" });
    });

    socket.on("join_chat", (room) => {
      socket.join(String(room));
    });

    socket.on("typing", (room) => {
      socket.to(String(room)).emit("typing");
    });

    socket.on("stop_typing", (room) => {
      socket.to(String(room)).emit("stop_typing");
    });

    socket.on("send_message", (newMessage) => {
      const chat = newMessage.chatId;
      if (!chat?.users) {
        return;
      }

      if (newMessage?._id) {
        Message.findByIdAndUpdate(newMessage._id, { readStatus: "delivered" }).catch(() => {});
      }

      chat.users.forEach((user) => {
        if (String(user._id) === String(newMessage.sender?._id)) {
          return;
        }

        socket.to(String(user._id)).emit("receive_message", newMessage);
      });
    });

    socket.on("message_read", ({ chatId, userId }) => {
      socket.to(String(chatId)).emit("message_read", { chatId, userId });
    });

    socket.on("disconnect", async () => {
      const userId = socket.data.userId;
      if (!userId) {
        return;
      }

      const activeCount = removeUserSocket(userId, socket.id);
      if (activeCount === 0) {
        await setUserStatus(userId, "offline");
        io.emit("user_status_changed", {
          userId,
          onlineStatus: "offline",
          lastSeen: new Date().toISOString(),
        });
      }
    });
  });
};

export const getIO = () => io;
