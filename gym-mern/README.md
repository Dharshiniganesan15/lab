# Gym MERN System

Role-based gym management MVP with daily plans, membership tracking, and check-ins.

## Tech
- Backend: Node.js, Express, Mongoose (MongoDB), JWT
- Frontend: React (Vite)

## Roles
- admin
- trainer
- receptionist
- member

## Entities
- User: name, email, passwordHash, role
- Plan: title, days[{ day, items[{ exercise, sets, reps }] }], createdBy
- Membership: user, plan, startDate, endDate, status(active|expired)
- CheckIn: user, at, method(manual), notes

## Quick start

### Backend
Create `server/.env` using the example:
```
PORT=4100
MONGO_URI=mongodb://127.0.0.1:27017/gym_mern
JWT_SECRET=replace_me
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5174
```
Then:
```bash
# in server
npm install
npm run dev
```

### Frontend
Create `client/.env`:
```
VITE_API_URL=http://localhost:4100/api
```
Then:
```bash
# in client
npm install
npm run dev
```
Open http://localhost:5174

## First user
- Register from UI creates a `member` only.
- To create staff (admin/trainer/receptionist), an admin must create them via API:
```
POST /api/users { name,email,password,role }
```
Tip: For initial admin, temporarily allow `role: admin` in `POST /api/auth/register` or create via DB.

## APIs (summary)
- Auth: POST /api/auth/register (member), POST /api/auth/login, GET /api/auth/me
- Users (admin): GET /api/users, POST /api/users
- Plans (trainer/admin): GET/POST/PUT/DELETE /api/plans
- Memberships (admin/receptionist): GET/POST/PUT /api/memberships
- Check-ins (member self or receptionist for a member): POST /api/checkins, GET /api/checkins

Notes: MVP; add validation, pagination, audit logs for production.
