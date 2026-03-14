# Chato

A production-ready full-stack real-time chat application with private chat, group messaging, online presence, typing indicators, file sharing, read receipts, search, and admin moderation tools.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router, Socket.IO Client
- Backend: Node.js, Express, Socket.IO
- Database: MongoDB Atlas with Mongoose
- Auth: JWT, bcrypt
- File Upload: Multer + Cloudinary
- Deployment: Vercel (frontend), Render/Railway (backend)

## Project Structure

```text
realtime-chat-app/
  frontend/
  backend/
  .env.example
  README.md
```

## Features

- User registration and login with JWT auth
- One-to-one and group chats
- Real-time messaging with Socket.IO
- Typing indicator
- Online/offline + last seen status
- File sharing (images/docs/PDF)
- Read receipts (sent/delivered/read model)
- User and message search
- Admin dashboard (user block/delete, chat monitoring, stats)
- Responsive UI with dark mode

## Environment Variables

Use root `.env.example`, or per-app templates in `frontend/.env.example` and `backend/.env.example`.

### Backend

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/realtime_connect
JWT_SECRET=replace_with_secure_random_string
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Run Locally

### 1) Clone and install

```bash
git clone <your-repo-url>
cd realtime-chat-app
cd backend && npm install
cd ../frontend && npm install
```

### 2) Configure env files

- Create `backend/.env` from `backend/.env.example`
- Create `frontend/.env` from `frontend/.env.example`

### 3) Start backend

```bash
cd backend
npm run dev
```

### 4) Start frontend

```bash
cd frontend
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## API Overview

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/users?q=`

### Chats

- `GET /api/chats`
- `GET /api/chats/search?q=`
- `POST /api/chats`
- `POST /api/chats/group`
- `PUT /api/chats/group/rename`
- `PUT /api/chats/group/add`
- `PUT /api/chats/group/remove`
- `DELETE /api/chats/:chatId`

### Messages

- `GET /api/messages/:chatId`
- `POST /api/messages` (multipart/form-data with optional `file`)
- `PATCH /api/messages/:chatId/read`
- `GET /api/messages/search?q=`

### Admin

- `GET /api/admin/stats`
- `GET /api/admin/users`
- `PATCH /api/admin/users/:userId/block`
- `PATCH /api/admin/users/:userId/unblock`
- `DELETE /api/admin/users/:userId`
- `GET /api/admin/chats`

## Socket Events

- `setup`
- `join_chat`
- `typing`
- `stop_typing`
- `send_message`
- `receive_message`
- `message_read`
- `user_status_changed`

## Deployment

### Frontend (Vercel)

1. Import `frontend` project in Vercel.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set env vars:
   - `VITE_API_URL`
   - `VITE_SOCKET_URL`

### Backend (Render)

1. Use `render.yaml` or create a web service manually.
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Set env vars from `backend/.env.example`.
6. Update `CLIENT_URL` to frontend production domain.

### MongoDB Atlas

1. Create cluster and database user.
2. Allow backend IP in Network Access.
3. Copy connection string into `MONGO_URI`.

## License

MIT
