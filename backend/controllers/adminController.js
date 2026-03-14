import Chat from "../models/Chat.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

export const getUsers = async (req, res) => {
  const users = await User.find().select("name email role isBlocked onlineStatus createdAt").sort({ createdAt: -1 });
  return res.json(users);
};

export const blockUser = async (req, res) => {
  const { userId } = req.params;
  const user = await User.findByIdAndUpdate(userId, { isBlocked: true }, { new: true }).select(
    "name email isBlocked"
  );

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json(user);
};

export const unblockUser = async (req, res) => {
  const { userId } = req.params;
  const user = await User.findByIdAndUpdate(userId, { isBlocked: false }, { new: true }).select(
    "name email isBlocked"
  );

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json(user);
};

export const deleteUser = async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await Message.deleteMany({
    $or: [{ sender: user._id }, { receiver: user._id }],
  });

  await Chat.updateMany({ users: user._id }, { $pull: { users: user._id } });
  await User.findByIdAndDelete(user._id);

  return res.json({ message: "User deleted" });
};

export const getStats = async (req, res) => {
  const [usersCount, chatsCount, messagesCount, onlineCount] = await Promise.all([
    User.countDocuments(),
    Chat.countDocuments(),
    Message.countDocuments(),
    User.countDocuments({ onlineStatus: "online" }),
  ]);

  return res.json({ usersCount, chatsCount, messagesCount, onlineCount });
};

export const monitorChats = async (req, res) => {
  const chats = await Chat.find()
    .populate("users", "name email")
    .populate("groupAdmin", "name email")
    .populate({ path: "latestMessage", populate: { path: "sender", select: "name email" } })
    .sort({ updatedAt: -1 })
    .limit(200);

  return res.json(chats);
};
