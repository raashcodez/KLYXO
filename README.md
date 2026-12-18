# KLYXO – Collaborative Project Management Platform

KLYXO is a web-based project management application designed to help users organize projects, manage tasks, and collaborate through a real-time Kanban board.

## Features

- User registration and login.
- JWT-based authentication.
- Password hashing.
- Organization and project management through backend APIs.
- Task creation, editing, deletion, and status updates.
- Interactive Kanban board.
- Drag-and-drop task management.
- Real-time task synchronization using Socket.IO.
- PostgreSQL database integration.
- Prisma ORM.

## Technology Stack

### Frontend
- React 19
- Vite 8
- JavaScript
- CSS
- Socket.IO Client
- dnd-kit

### Backend
- Node.js
- Express 5
- PostgreSQL 16
- Prisma ORM 7
- JWT
- bcryptjs
- Socket.IO
- Zod

## Project Structure

```text
quillance-project/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── socket/
│   │   └── server.js
│   ├── prisma/
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── socket/
│   │   └── App.jsx
│   └── package.json
│
├── documentation/
├── tests/
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js
- npm
- Docker Desktop
- PostgreSQL (or the provided PostgreSQL Docker container)

## Installation and Setup

### 1. Clone or copy the project

Open the project directory in VS Code.

### 2. Start PostgreSQL

If using the existing Docker container:

```powershell
docker start quillance-postgres
```

### 3. Configure backend environment variables

Create a `.env` file inside the backend directory.

Add:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_random_secret"
```

Replace the example values with your actual local configuration.

Never commit `.env` files or expose secret keys.

### 4. Install backend dependencies

```powershell
cd backend
npm install
```

### 5. Start the backend

Development:

```powershell
npm run dev
```

Production:

```powershell
npm start
```

Backend address:

```text
http://localhost:5000
```

### 6. Install frontend dependencies

Open another terminal:

```powershell
cd frontend
npm install
```

### 7. Start the frontend

```powershell
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

## API Overview

| Module | Endpoint | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Registration, login and profile |
| Organizations | `/api/organizations` | Organization operations |
| Projects | `/api/projects` | Project operations |
| Tasks | `/api/tasks` | Task operations |
| Health | `/api/health` | Backend health check |

Protected API routes require a valid JWT access token.

## Real-Time Communication

The application uses Socket.IO for real-time task synchronization.

Authenticated clients connect to the Socket.IO server and request access to project collaboration rooms.

The backend verifies organization membership before allowing a user to join a project room.

Supported real-time events include:

- `task-created`
- `task-updated`
- `task-deleted`
- `task-status-updated`

## Database

The application uses PostgreSQL with Prisma ORM.

Database schema and migrations are maintained in the backend Prisma directory.

To inspect migration status:

```powershell
npx prisma migrate status --config prisma7.config.ts
```

Run this command from the backend directory.

## Testing and Build

### Frontend production build

```powershell
cd frontend
npm run build
```

### Frontend lint

```powershell
npm run lint
```

### Backend development server

```powershell
cd backend
npm run dev
```

### API health check

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/health"
```

## Security

- Password hashing with bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Authenticated Socket.IO connections.
- Organization-membership checks for project room access.
- Restricted local development CORS origins.
- Environment-based configuration.

## Current Project Status

The following functionality has been manually verified during development:

- User authentication.
- Dashboard loading.
- Kanban board loading.
- Task creation, editing and deletion.
- Drag-and-drop task management.
- Backend API connectivity.
- Socket.IO authentication and connection.
- Real-time task synchronization between browser windows.
- Frontend production build.

Automated test coverage and production deployment require separate verification.

## License

This project is currently provided for educational and development purposes.