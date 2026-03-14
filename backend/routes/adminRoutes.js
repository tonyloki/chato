import express from "express";
import {
  blockUser,
  deleteUser,
  getStats,
  getUsers,
  monitorChats,
  unblockUser,
} from "../controllers/adminController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/users", getUsers);
router.patch("/users/:userId/block", blockUser);
router.patch("/users/:userId/unblock", unblockUser);
router.delete("/users/:userId", deleteUser);
router.get("/chats", monitorChats);
router.get("/stats", getStats);

export default router;
