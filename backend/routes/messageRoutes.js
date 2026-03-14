import express from "express";
import {
  getMessages,
  markMessagesRead,
  searchMessages,
  sendMessage,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/search", searchMessages);
router.get("/:chatId", getMessages);
router.post("/", upload.single("file"), sendMessage);
router.patch("/:chatId/read", markMessagesRead);

export default router;
