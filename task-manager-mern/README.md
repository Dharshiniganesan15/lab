# Task Manager MERN (Leader/Member)

MVP project management tool where a leader creates and assigns tasks and each member sees only their own tasks.

## Tech
- Backend: Node.js, Express, Mongoose (MongoDB), JWT, bcryptjs, CORS
- Frontend: React (Vite)

## Features
- Email/password auth with JWT
- Roles: `leader`, `member`
- Leader: create/edit tasks, assign to users
- Member: view and update status of own tasks

## Quick Start

### Prereqs
- Node 18+
- MongoDB URI (local or Atlas)

### Backend
```bash
# in server
npm install
npm run dev
```
Env file: `server/.env`
```
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/task_manager_mern
JWT_SECRET=replace_me
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend
```bash
# in client
npm install
npm run dev
```

Open http://localhost:5173

### Default flow
1. Register first user as `leader` via POST /api/auth/register or temporarily enable registration from UI.
2. Leader creates members and tasks from Leader Dashboard.
3. Members login and see only assigned tasks.

## Scripts
- server: `npm run dev` (nodemon) or `npm start`
- client: `npm run dev`

## Notes
- JWT stored in localStorage for simplicity. Consider httpOnly cookies for production.
- This is an MVP; add validation, pagination, and better error handling as needed.
