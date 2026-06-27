# Alumni Networking Portal

A full-stack alumni networking platform built with React, Tailwind CSS, Node.js, Express, MongoDB, and JWT authentication.

## Features

- Professional landing page with responsive hero, feature cards, navbar, and footer
- JWT-based authentication with role-aware login for student, alumni, and admin users
- Alumni registration with document upload and admin approval workflow
- Dashboard with sidebar navigation, top bar, responsive cards, and optional dark mode
- Alumni directory with search, filters, card-based results, and pagination
- Job board with alumni-only job posting
- Connections page with request, accept, reject, and message UI
- Profile page with editable details, skill management, profile image upload, and document links
- Admin dashboard for pending alumni registrations and approval actions
- Toast notifications, loading states, protected routes, and production build support

## Active Project Structure

```text
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    types/
    utils/
frontend/
  components/
  context/
  hooks/
  layouts/
  pages/
  services/
```

## Tech Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Database: MongoDB + Mongoose
- Auth: JWT
- Uploads: Multer

## Environment Setup

Create a `.env` file in the project root:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/alumni-networking-portal
JWT_SECRET=super-secret-key
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@college.edu
ADMIN_PASSWORD=Admin@123
```

## Install and Run

1. Install dependencies:

```bash
npm.cmd install
```

2. Make sure MongoDB is running locally at `mongodb://127.0.0.1:27017`.

3. Start the frontend and backend in development:

```bash
npm.cmd run dev
```

4. Open the app:

- Frontend: [http://localhost:5173](http://localhost:5173)
- API health check: [http://localhost:4000/api/health](http://localhost:4000/api/health)

## Production Build

```bash
npm.cmd run build
npm.cmd start
```

The Express server will serve the built frontend from `frontend-dist/`.

## Seeded Demo Accounts

- Admin
  - Email: `admin@college.edu`
  - Password: `Admin@123`
- Student
  - Email: `student@college.edu`
  - Password: `Password@123`
- Alumni
  - Email: `aarav@college.edu`
  - Password: `Password@123`

## Main API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/alumni`
- `GET /api/jobs`
- `POST /api/jobs`
- `GET /api/connections`
- `POST /api/connections`
- `PATCH /api/connections/:id`
- `GET /api/profile`
- `PUT /api/profile`
- `POST /api/profile/image`
- `GET /api/admin/pending-registrations`
- `PATCH /api/admin/registrations/:userId`

## Notes

- If PowerShell blocks the `npm` shim, use `npm.cmd`.
- Alumni registrations stay pending until approved by an admin.
- Uploaded files are stored in `backend/uploads/`.
