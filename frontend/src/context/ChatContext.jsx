import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import * as chatService from "../services/chatService";
import * as messageService from "../services/messageService";
import { connectSocket, getSocket } from "../socket/socket";
import { getOtherUser } from "../utils/chat";

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [remoteTyping, setRemoteTyping] = useState(false);

  const refreshChats = async () => {
    if (!user) {
      return;
    }
    setChatLoading(true);
    try {
      const data = await chatService.fetchChats();
      setChats(data);
    } finally {
      setChatLoading(false);
    }
  };

  const loadMessages = async (chat) => {
    if (!chat?._id) {
      return;
    }

    setMessagesLoading(true);
    try {
      const data = await messageService.fetchMessages(chat._id);
      setMessages(data);
      await messageService.markChatRead(chat._id);
      const socket = getSocket();
      socket?.emit("message_read", { chatId: chat._id, userId: user?._id });
    } finally {
      setMessagesLoading(false);
    }
  };

  const selectChat = async (chat) => {
    setSelectedChat(chat);
    const socket = getSocket();
    socket?.emit("join_chat", chat._id);
    await loadMessages(chat);
  };

  const openDirectChat = async (userId) => {
    const chat = await chatService.createOrAccessChat(userId);
    await refreshChats();
    await selectChat(chat);
  };

  const createGroupChat = async (groupName, users) => {
    const chat = await chatService.createGroup({ groupName, users });
    setChats((prev) => [chat, ...prev]);
  };

  const sendMessage = async ({ text, file }) => {
    if (!selectedChat?._id) {
      return;
    }

    const otherUser = getOtherUser(selectedChat, user._id);

    const savedMessage = await messageService.sendMessage({
      chatId: selectedChat._id,
      message: text,
      receiver: otherUser?._id,
      file,
    });

    setMessages((prev) => [...prev, savedMessage]);

    const socket = getSocket();
    socket?.emit("send_message", savedMessage);

    setChats((prev) => {
      const next = prev.map((chat) =>
        chat._id === selectedChat._id ? { ...chat, latestMessage: savedMessage, updatedAt: new Date().toISOString() } : chat
      );
      return [...next].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    });
  };

  const emitTyping = (isTyping) => {
    const socket = getSocket();
    if (!selectedChat?._id || !socket) {
      return;
    }

    socket.emit(isTyping ? "typing" : "stop_typing", selectedChat._id);
  };

  useEffect(() => {
    if (!user?._id) {
      return;
    }

    refreshChats();

    const socket = connectSocket();
    socket.emit("setup", user);

    const onReceiveMessage = (newMessage) => {
      const incomingChatId = newMessage.chatId?._id || newMessage.chatId;

      setChats((prev) => {
        const existing = prev.find((c) => c._id === incomingChatId);
        if (!existing) {
          refreshChats();
          return prev;
        }
        const next = prev.map((chat) =>
          chat._id === incomingChatId ? { ...chat, latestMessage: newMessage, updatedAt: new Date().toISOString() } : chat
        );
        return [...next].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      });

      if (selectedChat?._id === incomingChatId) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    const onTyping = () => setRemoteTyping(true);
    const onStopTyping = () => setRemoteTyping(false);

    const onStatusChanged = ({ userId, onlineStatus, lastSeen }) => {
      setChats((prev) =>
        prev.map((chat) => ({
          ...chat,
          users: chat.users?.map((member) =>
            member._id === userId ? { ...member, onlineStatus, lastSeen: lastSeen || member.lastSeen } : member
          ),
        }))
      );

      setSelectedChat((prev) => {
        if (!prev) {
          return prev;
        }
        return {
          ...prev,
          users: prev.users?.map((member) =>
            member._id === userId ? { ...member, onlineStatus, lastSeen: lastSeen || member.lastSeen } : member
          ),
        };
      });
    };

    socket.on("receive_message", onReceiveMessage);
    socket.on("typing", onTyping);
    socket.on("stop_typing", onStopTyping);
    socket.on("user_status_changed", onStatusChanged);

    return () => {
      socket.off("receive_message", onReceiveMessage);
      socket.off("typing", onTyping);
      socket.off("stop_typing", onStopTyping);
      socket.off("user_status_changed", onStatusChanged);
    };
  }, [user?._id, selectedChat?._id]);

  const value = useMemo(
    () => ({
      chats,
      selectedChat,
      messages,
      chatLoading,
      messagesLoading,
      remoteTyping,
      refreshChats,
      selectChat,
      openDirectChat,
      createGroupChat,
      sendMessage,
      emitTyping,
      setSelectedChat,
      setChats,
      setMessages,
    }),
    [
      chats,
      selectedChat,
      messages,
      chatLoading,
      messagesLoading,
      remoteTyping,
      user?._id,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used inside ChatProvider");
  }
  return context;
};
