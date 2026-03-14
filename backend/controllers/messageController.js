import cloudinary from "../config/cloudinary.js";
import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

const uploadToCloudinary = (buffer, mimetype) =>
  new Promise((resolve, reject) => {
    const base64 = `data:${mimetype};base64,${buffer.toString("base64")}`;

    cloudinary.uploader.upload(
      base64,
      {
        resource_type: "auto",
        folder: "realtime-connect/messages",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
  });

export const sendMessage = async (req, res) => {
  const { chatId, message = "", receiver } = req.body;

  if (!chatId) {
    return res.status(400).json({ message: "chatId is required" });
  }

  let fileUrl = "";
  let fileName = "";

  if (req.file) {
    const uploadResult = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
    fileUrl = uploadResult.secure_url;
    fileName = req.file.originalname;
  }

  if (!message.trim() && !fileUrl) {
    return res.status(400).json({ message: "Message text or file is required" });
  }

  const newMessage = await Message.create({
    sender: req.user._id,
    receiver: receiver || undefined,
    chatId,
    message,
    fileUrl,
    fileName,
    readStatus: "sent",
  });

  const fullMessage = await Message.findById(newMessage._id)
    .populate("sender", "name email profilePic")
    .populate("receiver", "name email profilePic")
    .populate({
      path: "chatId",
      populate: [
        { path: "users", select: "name email profilePic onlineStatus lastSeen" },
        { path: "groupAdmin", select: "name email profilePic" },
      ],
    });

  await Chat.findByIdAndUpdate(chatId, { latestMessage: fullMessage._id });

  return res.status(201).json(fullMessage);
};

export const getMessages = async (req, res) => {
  const { chatId } = req.params;

  const messages = await Message.find({ chatId })
    .populate("sender", "name email profilePic")
    .populate("receiver", "name email profilePic")
    .sort({ createdAt: 1 });

  return res.json(messages);
};

export const markMessagesRead = async (req, res) => {
  const { chatId } = req.params;

  await Message.updateMany(
    {
      chatId,
      sender: { $ne: req.user._id },
      readStatus: { $ne: "read" },
    },
    {
      $set: { readStatus: "read" },
      $addToSet: { readBy: req.user._id },
    }
  );

  return res.json({ message: "Messages marked as read" });
};

export const searchMessages = async (req, res) => {
  const { q = "" } = req.query;

  const chats = await Chat.find({ users: { $elemMatch: { $eq: req.user._id } } }).select("_id");
  const chatIds = chats.map((c) => c._id);

  const messages = await Message.find({
    chatId: { $in: chatIds },
    message: { $regex: q, $options: "i" },
  })
    .populate("sender", "name email profilePic")
    .populate("chatId", "isGroupChat groupName users")
    .sort({ createdAt: -1 })
    .limit(50);

  return res.json(messages);
};
