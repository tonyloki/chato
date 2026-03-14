import api from "./api";

export const fetchChats = async () => {
  const { data } = await api.get("/chats");
  return data;
};

export const createOrAccessChat = async (userId) => {
  const { data } = await api.post("/chats", { userId });
  return data;
};

export const createGroup = async (payload) => {
  const { data } = await api.post("/chats/group", payload);
  return data;
};

export const renameGroup = async (payload) => {
  const { data } = await api.put("/chats/group/rename", payload);
  return data;
};

export const addToGroup = async (payload) => {
  const { data } = await api.put("/chats/group/add", payload);
  return data;
};

export const removeFromGroup = async (payload) => {
  const { data } = await api.put("/chats/group/remove", payload);
  return data;
};

export const searchChats = async (query) => {
  const { data } = await api.get(`/chats/search?q=${encodeURIComponent(query)}`);
  return data;
};
