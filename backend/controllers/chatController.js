import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

const populateChat = (query) =>
  query
    .populate("users", "name email profilePic onlineStatus lastSeen role")
    .populate("groupAdmin", "name email profilePic")
    .populate({
      path: "latestMessage",
      populate: {
        path: "sender receiver",
        select: "name email profilePic",
      },
    });

export const accessChat = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  let chat = await Chat.findOne({
    isGroupChat: false,
    users: { $all: [req.user._id, userId] },
  });

  if (!chat) {
    chat = await Chat.create({
      users: [req.user._id, userId],
      isGroupChat: false,
    });
  }

  const fullChat = await populateChat(Chat.findById(chat._id));
  return res.status(200).json(fullChat);
};

export const fetchChats = async (req, res) => {
  const chats = await populateChat(
    Chat.find({ users: { $elemMatch: { $eq: req.user._id } } }).sort({ updatedAt: -1 })
  );

  return res.json(chats);
};

export const createGroupChat = async (req, res) => {
  const { groupName, users } = req.body;

  if (!groupName || !Array.isArray(users) || users.length < 2) {
    return res
      .status(400)
      .json({ message: "Group name and at least 2 users are required" });
  }

  const group = await Chat.create({
    groupName,
    isGroupChat: true,
    users: [...users, req.user._id],
    groupAdmin: req.user._id,
  });

  const fullGroup = await populateChat(Chat.findById(group._id));
  return res.status(201).json(fullGroup);
};

export const renameGroup = async (req, res) => {
  const { chatId, groupName } = req.body;

  const chat = await Chat.findById(chatId);
  if (!chat || !chat.isGroupChat) {
    return res.status(404).json({ message: "Group not found" });
  }

  if (String(chat.groupAdmin) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only group admin can rename group" });
  }

  chat.groupName = groupName;
  await chat.save();

  const fullChat = await populateChat(Chat.findById(chat._id));
  return res.json(fullChat);
};

export const addToGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const chat = await Chat.findById(chatId);
  if (!chat || !chat.isGroupChat) {
    return res.status(404).json({ message: "Group not found" });
  }

  if (String(chat.groupAdmin) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only group admin can add members" });
  }

  if (!chat.users.some((u) => String(u) === String(userId))) {
    chat.users.push(userId);
    await chat.save();
  }

  const fullChat = await populateChat(Chat.findById(chat._id));
  return res.json(fullChat);
};

export const removeFromGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const chat = await Chat.findById(chatId);
  if (!chat || !chat.isGroupChat) {
    return res.status(404).json({ message: "Group not found" });
  }

  const isAdmin = String(chat.groupAdmin) === String(req.user._id);
  const isSelf = String(userId) === String(req.user._id);

  if (!isAdmin && !isSelf) {
    return res.status(403).json({ message: "Only admin can remove other members" });
  }

  chat.users = chat.users.filter((u) => String(u) !== String(userId));
  await chat.save();

  const fullChat = await populateChat(Chat.findById(chat._id));
  return res.json(fullChat);
};

export const searchChats = async (req, res) => {
  const { q = "" } = req.query;

  const chats = await populateChat(
    Chat.find({
      users: { $elemMatch: { $eq: req.user._id } },
      $or: [{ groupName: { $regex: q, $options: "i" } }],
    }).sort({ updatedAt: -1 })
  );

  return res.json(chats);
};

export const deleteChat = async (req, res) => {
  const { chatId } = req.params;

  const chat = await Chat.findById(chatId);
  if (!chat) {
    return res.status(404).json({ message: "Chat not found" });
  }

  if (chat.isGroupChat && String(chat.groupAdmin) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only admin can delete this group" });
  }

  await Message.deleteMany({ chatId: chat._id });
  await chat.deleteOne();

  return res.json({ message: "Chat deleted successfully" });
};
