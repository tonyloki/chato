export const getChatName = (chat, currentUserId) => {
  if (!chat) {
    return "";
  }

  if (chat.isGroupChat) {
    return chat.groupName || "Unnamed Group";
  }

  const otherUser = chat.users?.find((u) => u._id !== currentUserId);
  return otherUser?.name || "Unknown User";
};

export const getOtherUser = (chat, currentUserId) => {
  if (!chat || chat.isGroupChat) {
    return null;
  }

  return chat.users?.find((u) => u._id !== currentUserId) || null;
};
