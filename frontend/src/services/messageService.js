import api from "./api";

export const fetchMessages = async (chatId) => {
  const { data } = await api.get(`/messages/${chatId}`);
  return data;
};

export const sendMessage = async ({ chatId, message, receiver, file }) => {
  const formData = new FormData();
  formData.append("chatId", chatId);
  if (message) {
    formData.append("message", message);
  }
  if (receiver) {
    formData.append("receiver", receiver);
  }
  if (file) {
    formData.append("file", file);
  }

  const { data } = await api.post("/messages", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const markChatRead = async (chatId) => {
  const { data } = await api.patch(`/messages/${chatId}/read`);
  return data;
};

export const searchMessages = async (query) => {
  const { data } = await api.get(`/messages/search?q=${encodeURIComponent(query)}`);
  return data;
};
