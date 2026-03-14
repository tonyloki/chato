import api from "./api";

export const getStats = async () => {
  const { data } = await api.get("/admin/stats");
  return data;
};

export const getUsers = async () => {
  const { data } = await api.get("/admin/users");
  return data;
};

export const blockUser = async (userId) => {
  const { data } = await api.patch(`/admin/users/${userId}/block`);
  return data;
};

export const unblockUser = async (userId) => {
  const { data } = await api.patch(`/admin/users/${userId}/unblock`);
  return data;
};

export const deleteUser = async (userId) => {
  const { data } = await api.delete(`/admin/users/${userId}`);
  return data;
};

export const monitorChats = async () => {
  const { data } = await api.get("/admin/chats");
  return data;
};
