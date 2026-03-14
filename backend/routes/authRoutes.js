import express from "express";
import { body } from "express-validator";
import { getMe, loginUser, registerUser, searchUsers } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2 }),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
  ],
  registerUser
);

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").isLength({ min: 6 })],
  loginUser
);

router.get("/me", protect, getMe);
router.get("/users", protect, searchUsers);

export default router;
