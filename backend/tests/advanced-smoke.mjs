import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { io } from "socket.io-client";

import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(backendRoot, ".env") });

const API_BASE = "http://localhost:5000/api";
const SOCKET_URL = "http://localhost:5000";
const stamp = Date.now();

const assertOk = (cond, message) => {
  if (!cond) {
    throw new Error(message);
  }
};

const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });

const jsonRequest = async (url, options = {}) => {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(`${options.method || "GET"} ${url} failed: ${res.status} ${JSON.stringify(data)}`);
  }

  return data;
};

const waitForEvent = (socket, event, timeout = 8000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, handler);
      reject(new Error(`Timeout waiting for socket event: ${event}`));
    }, timeout);

    const handler = (payload) => {
      clearTimeout(timer);
      resolve(payload);
    };

    socket.once(event, handler);
  });

const connectSocketForUser = async (user) => {
  const socket = io(SOCKET_URL, { transports: ["websocket"] });
  socket.emit("setup", user);
  await waitForEvent(socket, "connected");
  return socket;
};

const run = async () => {
  console.log("[A1/7] Registering users for advanced tests...");

  const u1 = await jsonRequest(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Adv One", email: `adv1_${stamp}@test.dev`, password: "SmokePass123!" }),
  });

  const u2 = await jsonRequest(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Adv Two", email: `adv2_${stamp}@test.dev`, password: "SmokePass123!" }),
  });

  const adminCandidate = await jsonRequest(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Adv Admin", email: `advadmin_${stamp}@test.dev`, password: "SmokePass123!" }),
  });

  console.log("[A2/7] Promoting admin test user in DB...");

  await mongoose.connect(process.env.MONGO_URI);
  await User.findByIdAndUpdate(adminCandidate._id, { role: "admin" });
  await mongoose.disconnect();

  const l1 = await jsonRequest(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: u1.email, password: "SmokePass123!" }),
  });

  const l2 = await jsonRequest(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: u2.email, password: "SmokePass123!" }),
  });

  const adminLogin = await jsonRequest(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: adminCandidate.email, password: "SmokePass123!" }),
  });

  assertOk(adminLogin.role === "admin", "Admin promotion/login failed");

  console.log("[A3/7] Creating direct chat for socket and upload tests...");

  const directChat = await jsonRequest(`${API_BASE}/chats`, {
    method: "POST",
    headers: { ...authHeaders(l1.token), "Content-Type": "application/json" },
    body: JSON.stringify({ userId: u2._id }),
  });

  assertOk(directChat?._id, "Direct chat creation failed");

  console.log("[A4/7] Validating socket typing and receive_message events...");

  const s1 = await connectSocketForUser(l1);
  const s2 = await connectSocketForUser(l2);
  s1.emit("join_chat", directChat._id);
  s2.emit("join_chat", directChat._id);

  const typingPromise = waitForEvent(s2, "typing");
  s1.emit("typing", directChat._id);
  await typingPromise;

  const stopTypingPromise = waitForEvent(s2, "stop_typing");
  s1.emit("stop_typing", directChat._id);
  await stopTypingPromise;

  const sentMessage = await jsonRequest(`${API_BASE}/messages`, {
    method: "POST",
    headers: { ...authHeaders(l1.token), "Content-Type": "application/json" },
    body: JSON.stringify({ chatId: directChat._id, message: "advanced socket message", receiver: u2._id }),
  });

  const receivePromise = waitForEvent(s2, "receive_message");
  s1.emit("send_message", sentMessage);
  const received = await receivePromise;
  assertOk(received?._id === sentMessage._id, "Socket receive_message payload mismatch");

  s1.disconnect();
  s2.disconnect();

  console.log("[A5/7] Validating file upload endpoint...");

  const tempFilePath = path.join(backendRoot, "tests", `smoke-${stamp}.txt`);
  fs.writeFileSync(tempFilePath, "smoke file content", "utf-8");

  const curlArgs = [
    "-s",
    "-X",
    "POST",
    `${API_BASE}/messages`,
    "-H",
    `Authorization: Bearer ${l1.token}`,
    "-F",
    `chatId=${directChat._id}`,
    "-F",
    `receiver=${u2._id}`,
    "-F",
    "message=file smoke message",
    "-F",
    `file=@${tempFilePath};type=text/plain`,
  ];

  const curlBinary = process.platform === "win32" ? "curl.exe" : "curl";

  const curlResult = spawnSync(curlBinary, curlArgs, {
    encoding: "utf-8",
    shell: false,
  });

  fs.unlinkSync(tempFilePath);

  if (curlResult.error) {
    throw new Error(`curl upload spawn error: ${curlResult.error.message}`);
  }

  if (curlResult.status !== 0) {
    throw new Error(
      `curl upload failed (code ${curlResult.status}): ${curlResult.stderr || "no stderr"}; stdout=${curlResult.stdout || ""}`
    );
  }

  let uploadData;
  try {
    uploadData = JSON.parse(curlResult.stdout || "{}");
  } catch {
    throw new Error(`Upload response parse failed: ${curlResult.stdout}`);
  }

  if (uploadData?.message && !uploadData?._id) {
    throw new Error(`File upload endpoint returned error: ${JSON.stringify(uploadData)}`);
  }

  assertOk(Boolean(uploadData.fileUrl), "File upload did not return fileUrl");

  console.log("[A6/7] Validating admin endpoints with admin user...");

  const stats = await jsonRequest(`${API_BASE}/admin/stats`, {
    headers: authHeaders(adminLogin.token),
  });

  const users = await jsonRequest(`${API_BASE}/admin/users`, {
    headers: authHeaders(adminLogin.token),
  });

  assertOk(stats.usersCount >= 3, "Admin stats invalid");
  assertOk(Array.isArray(users) && users.length >= 3, "Admin users list invalid");

  const forbidden = await fetch(`${API_BASE}/admin/stats`, {
    headers: authHeaders(l1.token),
  });
  assertOk(forbidden.status === 403, "Non-admin should be forbidden on admin route");

  console.log("[A7/7] Advanced smoke tests completed successfully");
  console.log("ADVANCED_RESULT: PASS");
};

run().catch((err) => {
  console.error(err.message || err);
  console.log("ADVANCED_RESULT: FAIL");
  process.exit(1);
});
