import express from "express";
import {
  accessChat,
  addToGroup,
  createGroupChat,
  deleteChat,
  fetchChats,
  removeFromGroup,
  renameGroup,
  searchChats,
} from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", fetchChats);
router.get("/search", searchChats);
router.post("/", accessChat);
router.post("/group", createGroupChat);
router.put("/group/rename", renameGroup);
router.put("/group/add", addToGroup);
router.put("/group/remove", removeFromGroup);
router.delete("/:chatId", deleteChat);

export default router;
